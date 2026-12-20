import { describe, expect, it } from "vite-plus/test";
import { decryptAes256Gcm } from "../../../prod-foundation-core";
import { executeR19F26 } from "../index";

const SECRET = "isolated-pr80-unit-test-secret-32b";

describe("vitagraph/features/r19-f26 (R19-F26)", () => {
	it("executes deterministic domain logic with HMAC seal, optional AES-256-GCM, and rejects DAG cycles", () => {
		const res = executeR19F26(
			{
				tenantId: "tenant-f26",
				subjectId: "subj-f26",
				summary: "Verified execution for R19-F26",
				workflowSteps: ["ingest", "verify", "seal"],
				dependencyEdges: [
					{ from: "ingest", to: "verify" },
					{ from: "verify", to: "seal" },
				],
				encryptPayload: true,
			},
			SECRET,
		);
		expect(res.featureId).toBe("R19-F26");
		expect(res.auditChecksum).toHaveLength(64);
		expect(res.cloudEvent.specversion).toBe("1.0");
		expect(res.sealedEnvelope).toBeDefined();
		if (res.sealedEnvelope) {
			expect(decryptAes256Gcm(res.sealedEnvelope, `${SECRET}:tenant-f26`)).toContain("subj-f26");
		}
		expect(() =>
			executeR19F26(
				{
					tenantId: "tenant-f26",
					subjectId: "subj-f26",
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
