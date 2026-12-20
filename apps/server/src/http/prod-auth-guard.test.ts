import type { AuthLookupStore } from "./prod-auth-guard";
import { describe, expect, it } from "vite-plus/test";
import { requireAuthenticatedPrincipal, sha256Hex, signHmacBearerToken } from "./prod-auth-guard";

const TEST_SECRET = "0123456789abcdef0123456789abcdef";

function createMockStore(validKey: string, validSession: string): AuthLookupStore {
	const keyHash = sha256Hex(validKey);
	return {
		async findApiKeyBySha256(hash) {
			if (hash !== keyHash) return null;
			return {
				id: "key-1",
				referenceId: "user-1",
				enabled: true,
				expiresAt: new Date(Date.now() + 60_000),
				metadata: { tenantId: "tenant-alpha", roles: ["admin"] },
				userRole: "user",
				banned: false,
			};
		},
		async findSessionByToken(token) {
			if (token !== validSession) return null;
			return {
				userId: "user-2",
				expiresAt: new Date(Date.now() + 60_000),
				userRole: "user",
				banned: false,
			};
		},
	};
}

describe("prod-auth-guard (fail-closed auth, tenant isolation, RBAC)", () => {
	const store = createMockStore("rr_live_secret_key", "sess_tok_123");

	it("rejects missing credentials and spoofed-only identity/role headers with 401 + no-store", async () => {
		const req = new Request("https://api.example.test/api/v2/test", {
			headers: {
				"x-tenant-id": "tenant-alpha",
				"x-actor-id": "user-1",
				"x-actor-roles": "owner",
				"x-actor-permissions": "*",
			},
		});
		const res = await requireAuthenticatedPrincipal(req, { store, signingSecret: TEST_SECRET });
		expect(res.ok).toBe(false);
		if (!res.ok) {
			expect(res.response.status).toBe(401);
			expect(res.response.headers.get("cache-control")).toBe("no-store");
		}
	});

	it("authenticates SHA-256 API key and blocks cross-tenant mismatch with 403", async () => {
		const okReq = new Request("https://api.example.test/api/v2/test", {
			headers: { "x-api-key": "rr_live_secret_key" },
		});
		const okRes = await requireAuthenticatedPrincipal(okReq, {
			store,
			signingSecret: TEST_SECRET,
			requiredRole: "admin",
			expectedTenantId: "tenant-alpha",
		});
		expect(okRes.ok).toBe(true);

		const badTenantReq = new Request("https://api.example.test/api/v2/test", {
			headers: { "x-api-key": "rr_live_secret_key", "x-tenant-id": "tenant-beta" },
		});
		const badRes = await requireAuthenticatedPrincipal(badTenantReq, { store, signingSecret: TEST_SECRET });
		expect(badRes.ok).toBe(false);
		if (!badRes.ok) expect(badRes.response.status).toBe(403);
	});

	it("authenticates HMAC Bearer token and rejects empty roles or insufficient role with 403", async () => {
		const emptyRolesTok = signHmacBearerToken(
			{ actorId: "u-3", tenantId: "tenant-alpha", roles: [], exp: Math.floor(Date.now() / 1000) + 60 },
			TEST_SECRET,
		);
		const resEmpty = await requireAuthenticatedPrincipal(
			new Request("https://api.example.test/api/v2/test", { headers: { authorization: `Bearer ${emptyRolesTok}` } }),
			{ store, signingSecret: TEST_SECRET },
		);
		expect(resEmpty.ok).toBe(false);
		if (!resEmpty.ok) expect(resEmpty.response.status).toBe(403);

		const viewerTok = signHmacBearerToken(
			{ actorId: "u-4", tenantId: "tenant-alpha", roles: ["viewer"], exp: Math.floor(Date.now() / 1000) + 60 },
			TEST_SECRET,
		);
		const resInsufficient = await requireAuthenticatedPrincipal(
			new Request("https://api.example.test/api/v2/test", { headers: { authorization: `Bearer ${viewerTok}` } }),
			{ store, signingSecret: TEST_SECRET, requiredRole: "admin" },
		);
		expect(resInsufficient.ok).toBe(false);
		if (!resInsufficient.ok) expect(resInsufficient.response.status).toBe(403);
	});

	it("authenticates active session cookie", async () => {
		const req = new Request("https://api.example.test/api/v2/test", {
			headers: { cookie: "better-auth.session_token=sess_tok_123" },
		});
		const res = await requireAuthenticatedPrincipal(req, { store, signingSecret: TEST_SECRET, requiredRole: "member" });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.principal.actorId).toBe("user-2");
			expect(res.principal.tenantId).toBe("tenant:user-2");
		}
	});
});
