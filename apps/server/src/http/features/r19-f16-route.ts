import { z } from "zod";
// @boundaries-ignore Isolated R19-F16 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F16 } from "../../../../../vitagraph/features/r19-f16";
import { createR19F16Repository } from "../../repositories/features/r19-f16-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F16_ROUTE_PATHS = [
	"/api/v2/interview_helper/frozen-v1-0-openapi-grpc-typed-client-sdks",
	"/api/v2/prod/f16-sdk-gateway",
] as const;

export const r19F16Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F16 = createProdFeatureHandler({
	featureId: "R19-F16",
	schema: r19F16Schema,
	defaultRepository: createR19F16Repository(),
	sseEnabled: false,
	sseEventName: "r19.f16.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F16({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
