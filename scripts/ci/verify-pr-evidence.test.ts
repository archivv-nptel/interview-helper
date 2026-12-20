import { describe, expect, it } from "vite-plus/test";
import { validateDiff, validatePrBody, validateTestReport } from "./verify-pr-evidence.mjs";

const VALID_BODY = `
## Summary
- Implements R19-F01 (Part of #1)

## Acceptance Evidence
| Layer | Status |
| :--- | :--- |
| Layer 1 | Done |

## Negative-Case / Before-Fix Proof
- Verified 401 on spoofed headers and 403 on cross-tenant access.

## Exact Commands & Results
- vp test run -> 100% passed

## Checklist
- [x] All checks passed
`;

describe("scripts/ci/verify-pr-evidence.mjs", () => {
	it("passes on valid PR body, clean diff, and 100% green JSON test report", () => {
		expect(validatePrBody(VALID_BODY)).toEqual([]);
		expect(validateDiff("+++ b/apps/server/src/http/sample.ts\n+export const ok = true;")).toEqual([]);
		expect(
			validateTestReport({ success: true, numTotalTests: 12, numFailedTests: 0, numPendingTests: 0, numTodoTests: 0 }),
		).toEqual([]);
	});

	it("fails closed on master tracker Closes #1, unchecked boxes, spoofed headers, FNV-1a, and skipped tests", () => {
		expect(validatePrBody(VALID_BODY.replace("Part of #1", "Closes #1")).length).toBeGreaterThan(0);
		expect(validatePrBody(VALID_BODY.replace("[x]", "[ ]")).length).toBeGreaterThan(0);
		expect(
			validateDiff('+++ b/apps/server/src/http/bad.ts\n+const r = request.headers.get("x-actor-roles");').length,
		).toBeGreaterThan(0);
		expect(validateDiff("+++ b/vitagraph/x.ts\n+const h = 2166136261;").length).toBeGreaterThan(0);
		expect(validateDiff("+++ b/vitagraph/x.test.ts\n+it.skip('bypass', () => {});").length).toBeGreaterThan(0);
		expect(
			validateTestReport({ success: true, numTotalTests: 10, numFailedTests: 0, numPendingTests: 1 }).length,
		).toBeGreaterThan(0);
		expect(validateTestReport({ success: false, numTotalTests: 0, numFailedTests: 0 }).length).toBeGreaterThan(0);
	});
});
