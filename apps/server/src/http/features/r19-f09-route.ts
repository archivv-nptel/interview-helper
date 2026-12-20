import { z } from "zod";
// @boundaries-ignore Isolated R19-F09 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F09 } from "../../../../../vitagraph/features/r19-f09";
import { createR19F09Repository } from "../../repositories/features/r19-f09-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F09_ROUTE_PATHS = [
	"/api/v2/interview_helper/r22-authzed-rebac-tenant-isolation",
	"/api/v2/prod/f09-rebac-tenant-isolation",
] as const;

export const r19F09Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F09 = createProdFeatureHandler({
	featureId: "R19-F09",
	schema: r19F09Schema,
	defaultRepository: createR19F09Repository(),
	sseEnabled: false,
	sseEventName: "r19.f09.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F09({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
