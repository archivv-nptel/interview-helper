import { z } from "zod";
// @boundaries-ignore Isolated R19-F19 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F19 } from "../../../../../vitagraph/features/r19-f19";
import { createR19F19Repository } from "../../repositories/features/r19-f19-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F19_ROUTE_PATHS = [
	"/api/v2/interview_helper/zero-friction-importer-interactive-templates",
	"/api/v2/prod/f19-onboarding-templates",
] as const;

export const r19F19Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F19 = createProdFeatureHandler({
	featureId: "R19-F19",
	schema: r19F19Schema,
	defaultRepository: createR19F19Repository(),
	sseEnabled: false,
	sseEventName: "r19.f19.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F19({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
