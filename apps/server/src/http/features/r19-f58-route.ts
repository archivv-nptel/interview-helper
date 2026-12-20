import { z } from "zod";
// @boundaries-ignore Isolated R19-F58 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F58 } from "../../../../../vitagraph/features/r19-f58";
import { createR19F58Repository } from "../../repositories/features/r19-f58-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F58_ROUTE_PATHS = [
	"/api/v2/interview_helper/employer-talent-pool-verified-candidate-api",
	"/api/v2/prod/f58-verified-talent-pool",
] as const;

export const r19F58Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F58 = createProdFeatureHandler({
	featureId: "R19-F58",
	schema: r19F58Schema,
	defaultRepository: createR19F58Repository(),
	sseEnabled: false,
	sseEventName: "r19.f58.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F58({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
