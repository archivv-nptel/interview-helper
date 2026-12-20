-- R19-F46: W3C OpenBadges 3.0 & Verifiable Credential Vault

CREATE TABLE IF NOT EXISTS "interview_helper_feature_f46_state" (
  "id" text PRIMARY KEY NOT NULL,
  "tenant_id" text NOT NULL,
  "actor_id" text NOT NULL,
  "idempotency_key" text NOT NULL,
  "version" integer DEFAULT 1 NOT NULL,
  "status" text DEFAULT 'active' NOT NULL,
  "payload_json" jsonb NOT NULL,
  "result_json" jsonb NOT NULL,
  "audit_checksum" text NOT NULL,
  "cloud_event_id" text NOT NULL,
  "deleted_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "interview_helper_feature_f46_state_tenant_idem_idx"
  ON "interview_helper_feature_f46_state" ("tenant_id", "idempotency_key");
CREATE INDEX IF NOT EXISTS "interview_helper_feature_f46_state_tenant_status_idx"
  ON "interview_helper_feature_f46_state" ("tenant_id", "status");
