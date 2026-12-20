import { z } from "zod";
// @boundaries-ignore Isolated R19-F61 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F61 } from "../../../../../vitagraph/features/r19-f61";
import { createR19F61Repository } from "../../repositories/features/r19-f61-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F61_ROUTE_PATHS = [
	"/api/v2/interview_helper/academic-cv-nih-biosketch-grant-formatter",
	"/api/v2/prod/f61-academic-biosketch",
] as const;

export const r19F61Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F61 = createProdFeatureHandler({
	featureId: "R19-F61",
	schema: r19F61Schema,
	defaultRepository: createR19F61Repository(),
	sseEnabled: false,
	sseEventName: "r19.f61.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F61({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
