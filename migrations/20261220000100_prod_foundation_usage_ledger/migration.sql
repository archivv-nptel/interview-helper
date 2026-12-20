-- Shared Foundation Migration: Immutable Usage Metering Ledger (R19-F01..R19-F80)

CREATE TABLE IF NOT EXISTS "interview_helper_prod_usage_ledger" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "feature_id" text NOT NULL,
  "actor_id" text NOT NULL,
  "units_consumed" integer DEFAULT 1 NOT NULL,
  "latency_ms" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "ih_prod_usage_ledger_tenant_feature_idx"
  ON "interview_helper_prod_usage_ledger" ("tenant_id", "feature_id");
