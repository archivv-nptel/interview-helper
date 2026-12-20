import { z } from "zod";
// @boundaries-ignore Isolated R19-F63 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F63 } from "../../../../../vitagraph/features/r19-f63";
import { createR19F63Repository } from "../../repositories/features/r19-f63-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F63_ROUTE_PATHS = [
	"/api/v2/interview_helper/internal-mobility-enterprise-skills-passport",
	"/api/v2/prod/f63-skills-passport",
] as const;

export const r19F63Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F63 = createProdFeatureHandler({
	featureId: "R19-F63",
	schema: r19F63Schema,
	defaultRepository: createR19F63Repository(),
	sseEnabled: false,
	sseEventName: "r19.f63.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F63({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
