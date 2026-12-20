import { z } from "zod";
// @boundaries-ignore Isolated R19-F78 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F78 } from "../../../../../vitagraph/features/r19-f78";
import { createR19F78Repository } from "../../repositories/features/r19-f78-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F78_ROUTE_PATHS = [
	"/api/v2/interview_helper/lifelong-career-timeline-annual-promotion-dossier",
	"/api/v2/prod/f78-promotion-dossier",
] as const;

export const r19F78Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F78 = createProdFeatureHandler({
	featureId: "R19-F78",
	schema: r19F78Schema,
	defaultRepository: createR19F78Repository(),
	sseEnabled: false,
	sseEventName: "r19.f78.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F78({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
