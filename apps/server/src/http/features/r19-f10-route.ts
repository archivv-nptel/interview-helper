import { z } from "zod";
// @boundaries-ignore Isolated R19-F10 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F10 } from "../../../../../vitagraph/features/r19-f10";
import { createR19F10Repository } from "../../repositories/features/r19-f10-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F10_ROUTE_PATHS = [
	"/api/v2/interview_helper/r38-unified-ai-router-dlp-guardrails",
	"/api/v2/prod/f10-ai-router-dlp",
] as const;

export const r19F10Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F10 = createProdFeatureHandler({
	featureId: "R19-F10",
	schema: r19F10Schema,
	defaultRepository: createR19F10Repository(),
	sseEnabled: false,
	sseEventName: "r19.f10.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F10({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
