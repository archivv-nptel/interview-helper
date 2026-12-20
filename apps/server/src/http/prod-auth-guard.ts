import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { apikey, session, user } from "@reactive-resume/db/schema";

export type ProdRole = "viewer" | "member" | "admin" | "owner";

const ROLE_RANK: Record<ProdRole, number> = {
	viewer: 1,
	member: 2,
	admin: 3,
	owner: 4,
};

export interface AuthenticatedPrincipal {
	actorId: string;
	tenantId: string;
	roles: ProdRole[];
	authMethod: "api-key" | "bearer-hmac" | "session-cookie";
}

export interface AuthLookupStore {
	findApiKeyBySha256(keySha256: string): Promise<{
		id: string;
		referenceId: string;
		enabled: boolean;
		expiresAt: Date | null;
		metadata: unknown;
		userRole: string | null;
		banned: boolean | null;
	} | null>;
	findSessionByToken(token: string): Promise<{
		userId: string;
		expiresAt: Date;
		userRole: string | null;
		banned: boolean | null;
	} | null>;
}

const NO_STORE_HEADERS = {
	"Content-Type": "application/json; charset=utf-8",
	"Cache-Control": "no-store",
};

export function prodJsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), { status, headers: NO_STORE_HEADERS });
}

export function sha256Hex(value: string): string {
	return createHash("sha256").update(value).digest("hex");
}

function parseRoles(rawRole: string | null | undefined, metadata?: unknown): ProdRole[] {
	const out = new Set<ProdRole>();
	const addIfValid = (v: unknown) => {
		if (typeof v !== "string") return;
		const norm = v.trim().toLowerCase();
		if (norm === "viewer" || norm === "member" || norm === "admin" || norm === "owner") {
			out.add(norm);
		} else if (norm === "user") {
			out.add("member");
		}
	};
	addIfValid(rawRole);
	if (metadata && typeof metadata === "object" && "roles" in metadata) {
		const rolesField = (metadata as { roles?: unknown }).roles;
		if (Array.isArray(rolesField)) {
			for (const r of rolesField) addIfValid(r);
		}
	}
	return [...out];
}

function extractTenantFromMetadata(referenceId: string, metadata?: unknown): string {
	if (metadata && typeof metadata === "object" && "tenantId" in metadata) {
		const t = (metadata as { tenantId?: unknown }).tenantId;
		if (typeof t === "string" && t.trim().length > 0) return t.trim();
	}
	return `tenant:${referenceId}`;
}

export function createDrizzleAuthLookupStore(): AuthLookupStore {
	return {
		async findApiKeyBySha256(keySha256: string) {
			const { db } = await import("@reactive-resume/db/client");
			const rows = await db
				.select({
					id: apikey.id,
					referenceId: apikey.referenceId,
					enabled: apikey.enabled,
					expiresAt: apikey.expiresAt,
					metadata: apikey.metadata,
					userRole: user.role,
					banned: user.banned,
				})
				.from(apikey)
				.innerJoin(user, eq(apikey.referenceId, user.id))
				.where(and(eq(apikey.key, keySha256), eq(apikey.enabled, true)))
				.limit(1);
			return rows[0] ?? null;
		},
		async findSessionByToken(token: string) {
			const { db } = await import("@reactive-resume/db/client");
			const now = new Date();
			const rows = await db
				.select({
					userId: session.userId,
					expiresAt: session.expiresAt,
					userRole: user.role,
					banned: user.banned,
				})
				.from(session)
				.innerJoin(user, eq(session.userId, user.id))
				.where(and(eq(session.token, token), gt(session.expiresAt, now)))
				.limit(1);
			return rows[0] ?? null;
		},
	};
}

async function resolveDefaultSigningSecret(): Promise<string> {
	const { env } = await import("@reactive-resume/env/server");
	return env.ENCRYPTION_SECRET ?? env.AUTH_SECRET;
}

export function signHmacBearerToken(
	payload: { actorId: string; tenantId: string; roles: ProdRole[]; exp: number },
	secret: string,
): string {
	const bodyB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
	const sig = createHmac("sha256", secret).update(bodyB64).digest("base64url");
	return `${bodyB64}.${sig}`;
}

function verifyHmacBearerToken(token: string, secret: string): AuthenticatedPrincipal | null {
	const parts = token.split(".");
	if (parts.length !== 2) return null;
	const [bodyB64, providedSig] = parts;
	if (!bodyB64 || !providedSig) return null;
	const expectedSig = createHmac("sha256", secret).update(bodyB64).digest("base64url");
	const a = Buffer.from(providedSig, "utf8");
	const b = Buffer.from(expectedSig, "utf8");
	if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
	try {
		const decoded = JSON.parse(Buffer.from(bodyB64, "base64url").toString("utf8")) as Record<string, unknown>;
		if (
			typeof decoded.actorId !== "string" ||
			typeof decoded.tenantId !== "string" ||
			typeof decoded.exp !== "number"
		) {
			return null;
		}
		if (decoded.exp <= Math.floor(Date.now() / 1000)) return null;
		const roles = Array.isArray(decoded.roles)
			? decoded.roles.filter((r): r is ProdRole => r === "viewer" || r === "member" || r === "admin" || r === "owner")
			: [];
		return { actorId: decoded.actorId, tenantId: decoded.tenantId, roles, authMethod: "bearer-hmac" };
	} catch {
		return null;
	}
}

function parseSessionCookie(cookieHeader: string | null): string | null {
	if (!cookieHeader) return null;
	for (const part of cookieHeader.split(";")) {
		const [k, ...rest] = part.trim().split("=");
		if (k === "better-auth.session_token" || k === "__Secure-better-auth.session_token") {
			const val = rest.join("=").trim();
			if (val) return decodeURIComponent(val);
		}
	}
	return null;
}

export interface GuardOptions {
	requiredRole?: ProdRole;
	expectedTenantId?: string;
	store?: AuthLookupStore;
	signingSecret?: string;
}

export type GuardResult = { ok: true; principal: AuthenticatedPrincipal } | { ok: false; response: Response };

/**
 * Centralized fail-closed server-side auth, tenant isolation & RBAC guard.
 * Never trusts raw spoofable headers (x-tenant-id, x-actor-id, x-actor-roles, x-actor-permissions).
 */
export async function requireAuthenticatedPrincipal(
	request: Request,
	options: GuardOptions = {},
): Promise<GuardResult> {
	const store = options.store ?? createDrizzleAuthLookupStore();
	let principal: AuthenticatedPrincipal | null = null;

	const apiKeyHeader = request.headers.get("x-api-key")?.trim();
	const authHeader = request.headers.get("authorization")?.trim();
	const cookieToken = parseSessionCookie(request.headers.get("cookie"));

	if (apiKeyHeader) {
		const row = await store.findApiKeyBySha256(sha256Hex(apiKeyHeader));
		if (row && row.enabled && !row.banned && (!row.expiresAt || row.expiresAt.getTime() > Date.now())) {
			principal = {
				actorId: row.referenceId,
				tenantId: extractTenantFromMetadata(row.referenceId, row.metadata),
				roles: parseRoles(row.userRole, row.metadata),
				authMethod: "api-key",
			};
		}
	} else if (authHeader?.toLowerCase().startsWith("bearer ")) {
		const secret = options.signingSecret ?? (await resolveDefaultSigningSecret());
		const token = authHeader.slice(7).trim();
		principal = verifyHmacBearerToken(token, secret);
	} else if (cookieToken) {
		const row = await store.findSessionByToken(cookieToken);
		if (row && !row.banned && row.expiresAt.getTime() > Date.now()) {
			principal = {
				actorId: row.userId,
				tenantId: `tenant:${row.userId}`,
				roles: parseRoles(row.userRole),
				authMethod: "session-cookie",
			};
		}
	}

	if (!principal) {
		return {
			ok: false,
			response: prodJsonResponse(
				{ error: "UNAUTHENTICATED", message: "Valid API key, signed Bearer token, or active session cookie required" },
				401,
			),
		};
	}

	const claimedTenantHeader = request.headers.get("x-tenant-id")?.trim();
	if (claimedTenantHeader && claimedTenantHeader !== principal.tenantId) {
		return {
			ok: false,
			response: prodJsonResponse(
				{ error: "TENANT_HEADER_MISMATCH", message: "Claimed x-tenant-id header does not match authenticated tenant" },
				403,
			),
		};
	}

	if (options.expectedTenantId && options.expectedTenantId !== principal.tenantId) {
		return {
			ok: false,
			response: prodJsonResponse({ error: "TENANT_MISMATCH", message: "Cross-tenant access is forbidden" }, 403),
		};
	}

	if (principal.roles.length === 0) {
		return {
			ok: false,
			response: prodJsonResponse(
				{ error: "FORBIDDEN_ROLE", message: "Authenticated principal has no assigned roles" },
				403,
			),
		};
	}

	if (options.requiredRole) {
		const minRank = ROLE_RANK[options.requiredRole];
		const maxHeld = Math.max(...principal.roles.map((r) => ROLE_RANK[r]));
		if (maxHeld < minRank) {
			return {
				ok: false,
				response: prodJsonResponse(
					{ error: "FORBIDDEN_ROLE", message: `Requires role ${options.requiredRole} or higher` },
					403,
				),
			};
		}
	}

	return { ok: true, principal };
}
