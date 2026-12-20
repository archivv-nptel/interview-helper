import { z } from "zod";
// @boundaries-ignore Isolated R19-F45 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F45 } from "../../../../../vitagraph/features/r19-f45";
import { createR19F45Repository } from "../../repositories/features/r19-f45-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F45_ROUTE_PATHS = [
	"/api/v2/interview_helper/anti-hallucination-fact-locked-ai-bullet-coach",
	"/api/v2/prod/f45-fact-locked-coach",
] as const;

export const r19F45Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F45 = createProdFeatureHandler({
	featureId: "R19-F45",
	schema: r19F45Schema,
	defaultRepository: createR19F45Repository(),
	sseEnabled: true,
	sseEventName: "r19.f45.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F45({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
