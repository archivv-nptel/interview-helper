import { z } from "zod";
// @boundaries-ignore Isolated R19-F47 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F47 } from "../../../../../vitagraph/features/r19-f47";
import { createR19F47Repository } from "../../repositories/features/r19-f47-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F47_ROUTE_PATHS = [
	"/api/v2/interview_helper/interactive-custom-domain-portfolio-microsites",
	"/api/v2/prod/f47-portfolio-microsites",
] as const;

export const r19F47Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F47 = createProdFeatureHandler({
	featureId: "R19-F47",
	schema: r19F47Schema,
	defaultRepository: createR19F47Repository(),
	sseEnabled: false,
	sseEventName: "r19.f47.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F47({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
