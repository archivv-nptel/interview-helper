import { z } from "zod";
// @boundaries-ignore Isolated R19-F64 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F64 } from "../../../../../vitagraph/features/r19-f64";
import { createR19F64Repository } from "../../repositories/features/r19-f64-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F64_ROUTE_PATHS = [
	"/api/v2/interview_helper/recruiter-agency-white-label-candidate-dossiers",
	"/api/v2/prod/f64-agency-dossiers",
] as const;

export const r19F64Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F64 = createProdFeatureHandler({
	featureId: "R19-F64",
	schema: r19F64Schema,
	defaultRepository: createR19F64Repository(),
	sseEnabled: false,
	sseEventName: "r19.f64.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F64({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
