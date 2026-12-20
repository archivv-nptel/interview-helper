import { z } from "zod";
// @boundaries-ignore Isolated R19-F25 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F25 } from "../../../../../vitagraph/features/r19-f25";
import { createR19F25Repository } from "../../repositories/features/r19-f25-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F25_ROUTE_PATHS = [
	"/api/v2/interview_helper/r16-feature-flags-controlled-rollout-sdk",
	"/api/v2/prod/f25-feature-flags",
] as const;

export const r19F25Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F25 = createProdFeatureHandler({
	featureId: "R19-F25",
	schema: r19F25Schema,
	defaultRepository: createR19F25Repository(),
	sseEnabled: false,
	sseEventName: "r19.f25.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F25({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
