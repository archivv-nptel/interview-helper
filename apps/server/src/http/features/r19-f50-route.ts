import { z } from "zod";
// @boundaries-ignore Isolated R19-F50 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F50 } from "../../../../../vitagraph/features/r19-f50";
import { createR19F50Repository } from "../../repositories/features/r19-f50-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F50_ROUTE_PATHS = [
	"/api/v2/interview_helper/high-accuracy-legacy-pdf-docx-to-json-ld-import",
	"/api/v2/prod/f50-legacy-resume-import",
] as const;

export const r19F50Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F50 = createProdFeatureHandler({
	featureId: "R19-F50",
	schema: r19F50Schema,
	defaultRepository: createR19F50Repository(),
	sseEnabled: true,
	sseEventName: "r19.f50.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F50({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
