# Repository Controls & Governance Inventory

| Control                                   | Path                                                       | Enforcement                                                                                    |
| :---------------------------------------- | :--------------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| Fail-Closed PR Evidence & Diff Gate       | `scripts/ci/verify-pr-evidence.mjs`                        | CI Job 1 (`Policy`) & Job 2 (`Verification Gate`)                                              |
| Hardened Two-Job GitHub Actions Workflow  | `.github/workflows/interview-helper-verification-gate.yml` | Read-only `pull_request` + `push` to `main`                                                    |
| Centralized Fail-Closed Auth & RBAC Guard | `apps/server/src/http/prod-auth-guard.ts`                  | Server HTTP production routes                                                                  |
| Code Ownership Protection                 | `CODEOWNERS`                                               | Protects `.github/workflows/`, `scripts/ci/`, `ci/`, `docs/engineering/`, `prod-auth-guard.ts` |
| PR Acceptance Evidence Template           | `.github/pull_request_template.md`                         | Enforced on non-draft PRs                                                                      |
| Host-Side Branch Protection               | `ci/main-rules.json`, `ci/protect-main.sh`                 | Applied via `gh api` by repo admin                                                             |
