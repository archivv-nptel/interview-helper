import { z } from "zod";
// @boundaries-ignore Isolated R19-F65 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F65 } from "../../../../../vitagraph/features/r19-f65";
import { createR19F65Repository } from "../../repositories/features/r19-f65-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F65_ROUTE_PATHS = [
	"/api/v2/interview_helper/real-time-compensation-offer-benchmarking",
	"/api/v2/prod/f65-comp-benchmark",
] as const;

export const r19F65Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F65 = createProdFeatureHandler({
	featureId: "R19-F65",
	schema: r19F65Schema,
	defaultRepository: createR19F65Repository(),
	sseEnabled: true,
	sseEventName: "r19.f65.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F65({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
