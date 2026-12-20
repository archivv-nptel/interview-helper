import { z } from "zod";
// @boundaries-ignore Isolated R19-F32 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F32 } from "../../../../../vitagraph/features/r19-f32";
import { createR19F32Repository } from "../../repositories/features/r19-f32-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F32_ROUTE_PATHS = [
	"/api/v2/interview_helper/sandboxed-plugin-marketplace-hook-runtime",
	"/api/v2/prod/f32-plugin-runtime",
] as const;

export const r19F32Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F32 = createProdFeatureHandler({
	featureId: "R19-F32",
	schema: r19F32Schema,
	defaultRepository: createR19F32Repository(),
	sseEnabled: false,
	sseEventName: "r19.f32.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F32({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
