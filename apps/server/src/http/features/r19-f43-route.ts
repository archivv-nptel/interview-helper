import { z } from "zod";
// @boundaries-ignore Isolated R19-F43 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F43 } from "../../../../../vitagraph/features/r19-f43";
import { createR19F43Repository } from "../../repositories/features/r19-f43-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F43_ROUTE_PATHS = [
	"/api/v2/interview_helper/semantic-ats-compatibility-parser-simulator",
	"/api/v2/prod/f43-ats-simulator",
] as const;

export const r19F43Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F43 = createProdFeatureHandler({
	featureId: "R19-F43",
	schema: r19F43Schema,
	defaultRepository: createR19F43Repository(),
	sseEnabled: false,
	sseEventName: "r19.f43.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F43({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
