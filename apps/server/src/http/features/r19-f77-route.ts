import { z } from "zod";
// @boundaries-ignore Isolated R19-F77 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F77 } from "../../../../../vitagraph/features/r19-f77";
import { createR19F77Repository } from "../../repositories/features/r19-f77-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F77_ROUTE_PATHS = [
	"/api/v2/interview_helper/high-volume-resume-parsing-matching-rest-api",
	"/api/v2/prod/f77-high-volume-parse-api",
] as const;

export const r19F77Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F77 = createProdFeatureHandler({
	featureId: "R19-F77",
	schema: r19F77Schema,
	defaultRepository: createR19F77Repository(),
	sseEnabled: false,
	sseEventName: "r19.f77.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F77({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
