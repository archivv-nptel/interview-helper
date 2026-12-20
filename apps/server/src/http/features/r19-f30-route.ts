import { z } from "zod";
// @boundaries-ignore Isolated R19-F30 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F30 } from "../../../../../vitagraph/features/r19-f30";
import { createR19F30Repository } from "../../repositories/features/r19-f30-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F30_ROUTE_PATHS = [
	"/api/v2/interview_helper/r34-neural-ocr-r43-attachment-ingestion",
	"/api/v2/prod/f30-neural-ocr-ingest",
] as const;

export const r19F30Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F30 = createProdFeatureHandler({
	featureId: "R19-F30",
	schema: r19F30Schema,
	defaultRepository: createR19F30Repository(),
	sseEnabled: false,
	sseEventName: "r19.f30.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F30({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
