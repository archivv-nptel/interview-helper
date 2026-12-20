import { z } from "zod";
// @boundaries-ignore Isolated R19-F38 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F38 } from "../../../../../vitagraph/features/r19-f38";
import { createR19F38Repository } from "../../repositories/features/r19-f38-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F38_ROUTE_PATHS = [
	"/api/v2/interview_helper/standalone-web-application",
	"/api/v2/prod/f38-standalone-web",
] as const;

export const r19F38Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F38 = createProdFeatureHandler({
	featureId: "R19-F38",
	schema: r19F38Schema,
	defaultRepository: createR19F38Repository(),
	sseEnabled: false,
	sseEventName: "r19.f38.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F38({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
