import { z } from "zod";
// @boundaries-ignore Isolated R19-F80 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F80 } from "../../../../../vitagraph/features/r19-f80";
import { createR19F80Repository } from "../../repositories/features/r19-f80-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F80_ROUTE_PATHS = [
	"/api/v2/interview_helper/autonomous-natural-language-ai-execution",
	"/api/v2/prod/f80-autonomous-nl-exec",
] as const;

export const r19F80Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F80 = createProdFeatureHandler({
	featureId: "R19-F80",
	schema: r19F80Schema,
	defaultRepository: createR19F80Repository(),
	sseEnabled: true,
	sseEventName: "r19.f80.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F80({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
