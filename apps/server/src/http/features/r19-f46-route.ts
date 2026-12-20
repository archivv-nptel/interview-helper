import { z } from "zod";
// @boundaries-ignore Isolated R19-F46 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F46 } from "../../../../../vitagraph/features/r19-f46";
import { createR19F46Repository } from "../../repositories/features/r19-f46-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F46_ROUTE_PATHS = [
	"/api/v2/interview_helper/w3c-openbadges-3-0-verifiable-credential-vault",
	"/api/v2/prod/f46-openbadges-vc-vault",
] as const;

export const r19F46Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F46 = createProdFeatureHandler({
	featureId: "R19-F46",
	schema: r19F46Schema,
	defaultRepository: createR19F46Repository(),
	sseEnabled: false,
	sseEventName: "r19.f46.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F46({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
