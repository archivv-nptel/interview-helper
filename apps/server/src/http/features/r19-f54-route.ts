import { z } from "zod";
// @boundaries-ignore Isolated R19-F54 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F54 } from "../../../../../vitagraph/features/r19-f54";
import { createR19F54Repository } from "../../repositories/features/r19-f54-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F54_ROUTE_PATHS = [
	"/api/v2/interview_helper/multilingual-cv-regional-format-transcompiler",
	"/api/v2/prod/f54-multilingual-cv",
] as const;

export const r19F54Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F54 = createProdFeatureHandler({
	featureId: "R19-F54",
	schema: r19F54Schema,
	defaultRepository: createR19F54Repository(),
	sseEnabled: false,
	sseEventName: "r19.f54.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F54({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
