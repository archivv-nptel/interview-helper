import { z } from "zod";
// @boundaries-ignore Isolated R19-F07 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F07 } from "../../../../../vitagraph/features/r19-f07";
import { createR19F07Repository } from "../../repositories/features/r19-f07-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F07_ROUTE_PATHS = [
	"/api/v2/interview_helper/linkedin-pdf-zero-loss-importer",
	"/api/v2/prod/f07-linkedin-pdf-importer",
] as const;

export const r19F07Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F07 = createProdFeatureHandler({
	featureId: "R19-F07",
	schema: r19F07Schema,
	defaultRepository: createR19F07Repository(),
	sseEnabled: false,
	sseEventName: "r19.f07.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F07({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
