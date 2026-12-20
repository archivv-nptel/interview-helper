import { index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export function createProdFeatureTable(tableName: string) {
	return pgTable(
		tableName,
		{
			id: text("id").primaryKey(),
			tenantId: text("tenant_id").notNull(),
			actorId: text("actor_id").notNull(),
			idempotencyKey: text("idempotency_key").notNull(),
			version: integer("version").notNull().default(1),
			status: text("status").notNull().default("active"),
			payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
			resultJson: jsonb("result_json").$type<Record<string, unknown>>().notNull(),
			auditChecksum: text("audit_checksum").notNull(),
			cloudEventId: text("cloud_event_id").notNull(),
			deletedAt: timestamp("deleted_at", { withTimezone: true }),
			createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
			updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
		},
		(table) => [
			uniqueIndex(`${tableName}_tenant_idem_idx`).on(table.tenantId, table.idempotencyKey),
			index(`${tableName}_tenant_status_idx`).on(table.tenantId, table.status),
		],
	);
}

export type ProdFeatureTable = ReturnType<typeof createProdFeatureTable>;

/** Immutable usage metering ledger shared across all R19-F01..R19-F80 features. */
export const interviewHelperProdUsageLedger = pgTable(
	"interview_helper_prod_usage_ledger",
	{
		id: text("id").primaryKey(),
		tenantId: text("tenant_id").notNull(),
		featureId: text("feature_id").notNull(),
		actorId: text("actor_id").notNull(),
		unitsConsumed: integer("units_consumed").notNull().default(1),
		latencyMs: integer("latency_ms").notNull().default(0),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(t) => [index("ih_prod_usage_ledger_tenant_feature_idx").on(t.tenantId, t.featureId)],
);
