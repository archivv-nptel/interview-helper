import { z } from "zod";
// @boundaries-ignore Isolated R19-F14 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F14 } from "../../../../../vitagraph/features/r19-f14";
import { createR19F14Repository } from "../../repositories/features/r19-f14-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F14_ROUTE_PATHS = [
	"/api/v2/interview_helper/r24-hybrid-lexical-vector-search-adapter",
	"/api/v2/prod/f14-hybrid-search",
] as const;

export const r19F14Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F14 = createProdFeatureHandler({
	featureId: "R19-F14",
	schema: r19F14Schema,
	defaultRepository: createR19F14Repository(),
	sseEnabled: false,
	sseEventName: "r19.f14.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F14({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
