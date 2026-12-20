import { randomUUID } from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { interviewHelperProdUsageLedger, type ProdFeatureTable } from "@reactive-resume/db/schema";

export interface ProdFeatureStateRow {
	id: string;
	tenantId: string;
	actorId: string;
	idempotencyKey: string;
	version: number;
	status: string;
	payloadJson: Record<string, unknown>;
	resultJson: Record<string, unknown>;
	auditChecksum: string;
	cloudEventId: string;
	deletedAt: Date | null;
	createdAt: Date;
	updatedAt: Date;
}

export interface CreateProdFeatureStateInput {
	tenantId: string;
	actorId: string;
	idempotencyKey: string;
	payloadJson: Record<string, unknown>;
	resultJson: Record<string, unknown>;
	auditChecksum: string;
	cloudEventId: string;
	latencyMs: number;
}

export interface ProdFeatureRepository {
	findByIdempotencyKey(tenantId: string, idempotencyKey: string): Promise<ProdFeatureStateRow | null>;
	createStateWithLedger(input: CreateProdFeatureStateInput): Promise<ProdFeatureStateRow>;
	listActiveByTenant(tenantId: string): Promise<ProdFeatureStateRow[]>;
	updateWithOptimisticLock(
		tenantId: string,
		id: string,
		expectedVersion: number,
		patch: {
			payloadJson: Record<string, unknown>;
			resultJson: Record<string, unknown>;
			auditChecksum: string;
		},
	): Promise<ProdFeatureStateRow | null>;
	softDeleteByTenant(tenantId: string, id: string): Promise<boolean>;
}

export class DrizzleProdFeatureRepository implements ProdFeatureRepository {
	constructor(
		private readonly featureId: string,
		private readonly table: ProdFeatureTable,
	) {}

	private async getDb() {
		const { db } = await import("@reactive-resume/db/client");
		return db;
	}

	async findByIdempotencyKey(tenantId: string, idempotencyKey: string): Promise<ProdFeatureStateRow | null> {
		const db = await this.getDb();
		const [row] = await db
			.select()
			.from(this.table)
			.where(
				and(
					eq(this.table.tenantId, tenantId),
					eq(this.table.idempotencyKey, idempotencyKey),
					isNull(this.table.deletedAt),
				),
			)
			.limit(1);
		return row ?? null;
	}

	async createStateWithLedger(input: CreateProdFeatureStateInput): Promise<ProdFeatureStateRow> {
		const db = await this.getDb();
		const id = randomUUID();
		const now = new Date();
		const [inserted] = await db
			.insert(this.table)
			.values({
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
				createdAt: now,
				updatedAt: now,
			})
			.returning();

		// Immutable usage ledger: DELETE soft-deletes traces only and never refunds usage budgets.
		await db.insert(interviewHelperProdUsageLedger).values({
			id: randomUUID(),
			tenantId: input.tenantId,
			featureId: this.featureId,
			actorId: input.actorId,
			unitsConsumed: 1,
			latencyMs: Math.max(0, Math.round(input.latencyMs)),
			createdAt: now,
		});

		if (!inserted) {
			throw new Error(`Failed to persist state for ${this.featureId}`);
		}
		return inserted;
	}

	async listActiveByTenant(tenantId: string): Promise<ProdFeatureStateRow[]> {
		const db = await this.getDb();
		return db
			.select()
			.from(this.table)
			.where(and(eq(this.table.tenantId, tenantId), isNull(this.table.deletedAt)))
			.orderBy(desc(this.table.updatedAt))
			.limit(100);
	}

	async updateWithOptimisticLock(
		tenantId: string,
		id: string,
		expectedVersion: number,
		patch: {
			payloadJson: Record<string, unknown>;
			resultJson: Record<string, unknown>;
			auditChecksum: string;
		},
	): Promise<ProdFeatureStateRow | null> {
		const db = await this.getDb();
		const [updated] = await db
			.update(this.table)
			.set({
				payloadJson: patch.payloadJson,
				resultJson: patch.resultJson,
				auditChecksum: patch.auditChecksum,
				version: expectedVersion + 1,
				updatedAt: new Date(),
			})
			.where(
				and(
					eq(this.table.id, id),
					eq(this.table.tenantId, tenantId),
					eq(this.table.version, expectedVersion),
					isNull(this.table.deletedAt),
				),
			)
			.returning();
		return updated ?? null;
	}

	async softDeleteByTenant(tenantId: string, id: string): Promise<boolean> {
		const db = await this.getDb();
		const [deleted] = await db
			.update(this.table)
			.set({
				status: "deleted",
				deletedAt: new Date(),
				updatedAt: new Date(),
			})
			.where(and(eq(this.table.id, id), eq(this.table.tenantId, tenantId), isNull(this.table.deletedAt)))
			.returning({ id: this.table.id });
		return Boolean(deleted);
	}
}
