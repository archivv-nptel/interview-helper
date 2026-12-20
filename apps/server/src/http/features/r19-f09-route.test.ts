import type {
	CreateProdFeatureStateInput,
	ProdFeatureRepository,
	ProdFeatureStateRow,
} from "../../repositories/prod-foundation-repository";
import { describe, expect, it } from "vite-plus/test";
import { signHmacBearerToken } from "../prod-auth-guard";
import { handleR19F09, R19_F09_ROUTE_PATHS } from "./r19-f09-route";

const SECRET = "isolated-pr80-route-test-secret-32b";

function createMockRepo(): { repo: ProdFeatureRepository; ledgerCount: () => number } {
	const rows = new Map<string, ProdFeatureStateRow>();
	let ledger = 0;
	const repo: ProdFeatureRepository = {
		async findByIdempotencyKey(tenantId, idempotencyKey) {
			for (const row of rows.values()) {
				if (row.deletedAt === null && row.tenantId === tenantId && row.idempotencyKey === idempotencyKey) return row;
			}
			return null;
		},
		async createStateWithLedger(input: CreateProdFeatureStateInput) {
			const id = "rec_f09_" + String(rows.size + 1);
			const now = new Date();
			const row: ProdFeatureStateRow = {
				id,
				tenantId: input.tenantId,
				actorId: input.actorId,
				idempotencyKey: input.idempotencyKey,
				version: 1,
				status: "active",
				payloadJson: input.payloadJson,
				resultJson: input.resultJson,
				auditChecksum: input.auditChecksum,
				cloudEventId: input.cloudEventId,
				deletedAt: null,
				createdAt: now,
				updatedAt: now,
			};
			rows.set(id, row);
			ledger += 1;
			return row;
		},
		async listActiveByTenant(tenantId) {
			return Array.from(rows.values()).filter((r) => r.deletedAt === null && r.tenantId === tenantId);
		},
		async updateWithOptimisticLock(tenantId, id, expectedVersion, patch) {
			const existing = rows.get(id);
			if (
				!existing ||
				existing.deletedAt !== null ||
				existing.tenantId !== tenantId ||
				existing.version !== expectedVersion
			) {
				return null;
			}
			const updated: ProdFeatureStateRow = {
				...existing,
				...patch,
				version: existing.version + 1,
				updatedAt: new Date(),
			};
			rows.set(id, updated);
			return updated;
		},
		async softDeleteByTenant(tenantId, id) {
			const existing = rows.get(id);
			if (!existing || existing.deletedAt !== null || existing.tenantId !== tenantId) return false;
			rows.set(id, { ...existing, status: "deleted", deletedAt: new Date() });
			return true;
		},
	};
	return { repo, ledgerCount: () => ledger };
}

describe("r19-f09-route (R19-F09)", () => {
	it("enforces 401 fail-closed auth, idempotency, 409 optimistic locking, and non-refunding soft DELETE", async () => {
		expect(R19_F09_ROUTE_PATHS).toHaveLength(2);
		const { repo, ledgerCount } = createMockRepo();
		const unauth = await handleR19F09(
			new Request("http://localhost/api/v2/prod/f09-rebac-tenant-isolation", {
				method: "GET",
				headers: { "x-tenant-id": "spoof" },
			}),
			{ repository: repo, hmacSecret: SECRET },
		);
		expect(unauth.status).toBe(401);
		expect(unauth.headers.get("cache-control")).toBe("no-store");

		const token = signHmacBearerToken(
			{ tenantId: "tenant-f09", actorId: "actor-f09", roles: ["member"], exp: Math.floor(Date.now() / 1000) + 3600 },
			SECRET,
		);
		const auth = `Bearer ${token}`;
		const payload = { subjectId: "subj-f09", summary: "Production test for R19-F09" };
		const created = await handleR19F09(
			new Request("http://localhost/api/v2/prod/f09-rebac-tenant-isolation", {
				method: "POST",
				headers: { Authorization: auth, "Content-Type": "application/json", "Idempotency-Key": "idem-f09" },
				body: JSON.stringify(payload),
			}),
			{ repository: repo, hmacSecret: SECRET },
		);
		expect(created.status).toBe(201);
		const body = (await created.json()) as { item: ProdFeatureStateRow };
		expect(ledgerCount()).toBe(1);

		const replay = await handleR19F09(
			new Request("http://localhost/api/v2/prod/f09-rebac-tenant-isolation", {
				method: "POST",
				headers: { Authorization: auth, "Content-Type": "application/json", "Idempotency-Key": "idem-f09" },
				body: JSON.stringify(payload),
			}),
			{ repository: repo, hmacSecret: SECRET },
		);
		expect(replay.status).toBe(200);
		expect(ledgerCount()).toBe(1);

		const conflict = await handleR19F09(
			new Request("http://localhost/api/v2/prod/f09-rebac-tenant-isolation", {
				method: "PATCH",
				headers: { Authorization: auth, "Content-Type": "application/json" },
				body: JSON.stringify({ id: body.item.id, expectedVersion: 99, payload }),
			}),
			{ repository: repo, hmacSecret: SECRET },
		);
		expect(conflict.status).toBe(409);

		const del = await handleR19F09(
			new Request(`http://localhost/api/v2/prod/f09-rebac-tenant-isolation?id=${body.item.id}`, {
				method: "DELETE",
				headers: { Authorization: auth },
			}),
			{ repository: repo, hmacSecret: SECRET },
		);
		expect(del.status).toBe(200);
		expect(((await del.json()) as { usageLedgerRefunded: boolean }).usageLedgerRefunded).toBe(false);
		expect(ledgerCount()).toBe(1);
	});
});
