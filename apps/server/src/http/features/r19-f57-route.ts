import { z } from "zod";
// @boundaries-ignore Isolated R19-F57 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F57 } from "../../../../../vitagraph/features/r19-f57";
import { createR19F57Repository } from "../../repositories/features/r19-f57-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F57_ROUTE_PATHS = [
	"/api/v2/interview_helper/career-mobility-skill-gap-graph-navigator",
	"/api/v2/prod/f57-career-mobility-graph",
] as const;

export const r19F57Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F57 = createProdFeatureHandler({
	featureId: "R19-F57",
	schema: r19F57Schema,
	defaultRepository: createR19F57Repository(),
	sseEnabled: false,
	sseEventName: "r19.f57.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F57({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
