import { z } from "zod";
// @boundaries-ignore Isolated R19-F03 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F03 } from "../../../../../vitagraph/features/r19-f03";
import { createR19F03Repository } from "../../repositories/features/r19-f03-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F03_ROUTE_PATHS = [
	"/api/v2/interview_helper/real-time-visual-typography-studio",
	"/api/v2/prod/f03-typography-studio",
] as const;

export const r19F03Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F03 = createProdFeatureHandler({
	featureId: "R19-F03",
	schema: r19F03Schema,
	defaultRepository: createR19F03Repository(),
	sseEnabled: false,
	sseEventName: "r19.f03.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F03({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
