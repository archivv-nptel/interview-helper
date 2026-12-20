import { z } from "zod";
// @boundaries-ignore Isolated R19-F79 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F79 } from "../../../../../vitagraph/features/r19-f79";
import { createR19F79Repository } from "../../repositories/features/r19-f79-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F79_ROUTE_PATHS = [
	"/api/v2/interview_helper/open-weight-ai-model-research-ats-matching-career-embeddings-tai",
	"/api/v2/prod/f79-open-weight-models",
] as const;

export const r19F79Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F79 = createProdFeatureHandler({
	featureId: "R19-F79",
	schema: r19F79Schema,
	defaultRepository: createR19F79Repository(),
	sseEnabled: false,
	sseEventName: "r19.f79.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F79({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
