# Contributing to `interview-helper`

1. Read `AGENTS.md` and `docs/engineering/verification.md` before opening a PR.
2. Every feature PR must satisfy all 4 production layers (Drizzle schema + migration + live repository, real `node:crypto` domain logic, fail-closed `prod-auth-guard` Zod REST route, and mounted interactive UI + positive/negative tests).
3. Keep PRs strictly scoped to their feature branch; never include unrelated config edits.
4. Reference master tracker issues with `Part of #<tracker> (<FEATURE_IDs>)` — never `Closes #` or `Fixes #`.
5. Keep incomplete PRs in **Draft** until `verify-pr-evidence.mjs` and the full Verification Gate pass with zero warnings and zero skipped tests.
