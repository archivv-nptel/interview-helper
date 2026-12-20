import { z } from "zod";
// @boundaries-ignore Isolated R19-F36 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F36 } from "../../../../../vitagraph/features/r19-f36";
import { createR19F36Repository } from "../../repositories/features/r19-f36-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F36_ROUTE_PATHS = [
	"/api/v2/interview_helper/active-active-multi-region-geo-replication",
	"/api/v2/prod/f36-multi-region-geo",
] as const;

export const r19F36Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F36 = createProdFeatureHandler({
	featureId: "R19-F36",
	schema: r19F36Schema,
	defaultRepository: createR19F36Repository(),
	sseEnabled: false,
	sseEventName: "r19.f36.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F36({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
