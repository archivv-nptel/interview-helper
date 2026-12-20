import { z } from "zod";
// @boundaries-ignore Isolated R19-F66 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F66 } from "../../../../../vitagraph/features/r19-f66";
import { createR19F66Repository } from "../../repositories/features/r19-f66-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F66_ROUTE_PATHS = [
	"/api/v2/interview_helper/voice-to-resume-career-story-builder-r10",
	"/api/v2/prod/f66-voice-to-resume",
] as const;

export const r19F66Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F66 = createProdFeatureHandler({
	featureId: "R19-F66",
	schema: r19F66Schema,
	defaultRepository: createR19F66Repository(),
	sseEnabled: false,
	sseEventName: "r19.f66.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F66({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
