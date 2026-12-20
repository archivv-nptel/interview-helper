import { z } from "zod";
// @boundaries-ignore Isolated R19-F74 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F74 } from "../../../../../vitagraph/features/r19-f74";
import { createR19F74Repository } from "../../repositories/features/r19-f74-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F74_ROUTE_PATHS = [
	"/api/v2/interview_helper/video-pitch-intro-card-embeds-via-r09-r02",
	"/api/v2/prod/f74-video-pitch-embeds",
] as const;

export const r19F74Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F74 = createProdFeatureHandler({
	featureId: "R19-F74",
	schema: r19F74Schema,
	defaultRepository: createR19F74Repository(),
	sseEnabled: false,
	sseEventName: "r19.f74.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F74({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
