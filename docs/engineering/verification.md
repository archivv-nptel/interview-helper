# Verification & Exact 100% 4-Layer Completion Standard

Every production feature batch on `archivv-nptel/interview-helper` MUST satisfy all four vertical layers and pass the full local + CI verification gate before merge.

## Baseline Commands

1. Formatter: `vp fmt --check`
2. Workspace Boundaries: `vp run check:boundaries`
3. Zero-Warning Lint: `vp lint --deny-warnings`
4. Strict Typecheck: `vp run --filter server --filter @reactive-resume/db --filter web typecheck`
5. Automated Tests (JSON Report): `vp test run --reporter=json --outputFile=reports/vitest-report.json <suites>`
6. Fail-Closed Evidence Gate: `node scripts/ci/verify-pr-evidence.mjs --test-report reports/vitest-report.json`

## 4-Layer 100% Completion Checklist

- **Layer 1 (Persistence):** Drizzle PostgreSQL schema in `packages/db/src/schema/`, exact SQL migration (`IF NOT EXISTS` DDL + composite tenant indexes + `version` column), and live Drizzle repository classes calling `db.insert/select/update/delete` (zero volatile in-memory Map/array runtime adapters inside production API routes).
- **Layer 2 (Domain & Crypto):** Real `node:crypto` (`HMAC-SHA256`, `AES-256-GCM`, `SHA-256`, `timingSafeEqual`), strict per-tenant isolation, per-tenant sliding-window circuit breakers (5 fails / 30s), per-tenant adaptive token-bucket rate limiters (429), `Idempotency-Key` deduplication, optimistic locking (`expectedVersion` -> `409 Conflict`), immutable usage ledgers, server-measured latency, and CloudEvents 1.0 / SSE streaming.
- **Layer 3 (Auth & Routes):** Centralized fail-closed `prod-auth-guard.ts` backed by Drizzle `apikey` (SHA-256 lookup) + `session`/`user` tables + validated `env.AUTH_SECRET`; dedicated Zod-validated REST routes plus exact roadmap slug aliases returning `400/401/403/409/429/200/201` with `Cache-Control: no-store`.
- **Layer 4 (UI & Regression Tests):** Mounted interactive React/TanStack Router CRUD page wired via authenticated `fetch()` with loading, empty, error, healthy/degraded, and success states + positive & negative regression tests.

## Tracker Safety Rule

NEVER write `Closes #1`, `Fixes #1`, `Closes #2`, or `Fixes #2` on master roadmap tracker issues. Always reference `Part of #<tracker> (<FEATURE_IDs>)`.
