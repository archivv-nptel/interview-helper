# Standing Engineering & Verification Standard (`archivv-nptel/interview-helper`)

All PRs targeting `main` MUST:
1. Pass **Interview Helper Verification Gate** (0 lint warnings, 0 typecheck errors, 100% passing tests with JSON report verified by `scripts/ci/verify-pr-evidence.mjs`).
2. Satisfy all 4 production layers (real Drizzle persistence, real `node:crypto` domain logic, fail-closed `prod-auth-guard.ts` Zod routes, and mounted interactive UI).
3. Reference master tracker issues with `Part of #<tracker> (<FEATURE_IDs>)` — never `Closes #` or `Fixes #`.
