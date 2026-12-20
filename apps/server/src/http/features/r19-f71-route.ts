import { z } from "zod";
// @boundaries-ignore Isolated R19-F71 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F71 } from "../../../../../vitagraph/features/r19-f71";
import { createR19F71Repository } from "../../repositories/features/r19-f71-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F71_ROUTE_PATHS = [
	"/api/v2/interview_helper/alumni-network-mentorship-referral-matching",
	"/api/v2/prod/f71-alumni-mentorship",
] as const;

export const r19F71Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F71 = createProdFeatureHandler({
	featureId: "R19-F71",
	schema: r19F71Schema,
	defaultRepository: createR19F71Repository(),
	sseEnabled: false,
	sseEventName: "r19.f71.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F71({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
