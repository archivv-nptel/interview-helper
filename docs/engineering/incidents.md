# Engineering Incidents & Root-Cause Catalog

## INC-001: Volatile In-Memory Adapters & Spoofable Identity Headers in Early Prototypes

- **Audit Finding:** Earlier prototype routes used process-local `Map` stores and trusted raw `x-tenant-id` / `x-user-id` request headers without database-backed credential verification.
- **Root Cause:** Missing centralized fail-closed auth middleware (`prod-auth-guard.ts`) and missing Drizzle repository layer for `R19` production features.
- **Permanent Control:** Enforced by `scripts/ci/verify-pr-evidence.mjs` (rejects spoofable `x-actor-roles`, `x-actor-permissions`, and unverified raw `x-tenant-id` reads in API handlers) and `apps/server/src/http/prod-auth-guard.ts` (401/403 fail-closed verification against Drizzle `apikey`/`session` tables).

## INC-002: Missing Mounted Interactive UI & Multiplexed Routes

- **Audit Finding:** Feature routes lacked mounted TanStack Router interactive CRUD pages in `apps/web/src/routes/dashboard/`.
- **Permanent Control:** Every 5-feature production batch must mount an interactive dashboard route wired to authenticated `fetch()` endpoints with positive and negative regression tests.

## INC-003: Non-Cryptographic Hashes & Unverified Test Reports

- **Audit Finding:** Risk of placeholder hashes (FNV-1a/MD5) or skipped tests (`it.skip`/`test.skip`) silently passing CI.
- **Permanent Control:** `scripts/ci/verify-pr-evidence.mjs` fails closed on FNV-1a/MD5/toy hashes, `.skip`/`.only`, `continue-on-error: true`, unresolved `TODO`/`FIXME`, or any JSON test report with 0 tests, >0 failures, or >0 skips.
