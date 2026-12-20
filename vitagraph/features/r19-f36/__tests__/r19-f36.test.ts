import { describe, expect, it } from "vite-plus/test";
import { decryptAes256Gcm } from "../../../prod-foundation-core";
import { executeR19F36 } from "../index";

const SECRET = "isolated-pr80-unit-test-secret-32b";

describe("vitagraph/features/r19-f36 (R19-F36)", () => {
	it("executes deterministic domain logic with HMAC seal, optional AES-256-GCM, and rejects DAG cycles", () => {
		const res = executeR19F36(
			{
				tenantId: "tenant-f36",
				subjectId: "subj-f36",
				summary: "Verified execution for R19-F36",
				workflowSteps: ["ingest", "verify", "seal"],
				dependencyEdges: [
					{ from: "ingest", to: "verify" },
					{ from: "verify", to: "seal" },
				],
				encryptPayload: true,
			},
			SECRET,
		);
		expect(res.featureId).toBe("R19-F36");
		expect(res.auditChecksum).toHaveLength(64);
		expect(res.cloudEvent.specversion).toBe("1.0");
		expect(res.sealedEnvelope).toBeDefined();
		if (res.sealedEnvelope) {
			expect(decryptAes256Gcm(res.sealedEnvelope, `${SECRET}:tenant-f36`)).toContain("subj-f36");
		}
		expect(() =>
			executeR19F36(
				{
					tenantId: "tenant-f36",
					subjectId: "subj-f36",
					summary: "Cycle check",
					workflowSteps: ["a", "b"],
					dependencyEdges: [
						{ from: "a", to: "b" },
						{ from: "b", to: "a" },
					],
				},
				SECRET,
			),
		).toThrow(/DAG cycle/i);
	});
});
