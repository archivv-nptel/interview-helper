import { z } from "zod";
// @boundaries-ignore Isolated R19-F67 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F67 } from "../../../../../vitagraph/features/r19-f67";
import { createR19F67Repository } from "../../repositories/features/r19-f67-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F67_ROUTE_PATHS = [
	"/api/v2/interview_helper/r08-client-side-e2ee-private-career-vault",
	"/api/v2/prod/f67-e2ee-career-vault",
] as const;

export const r19F67Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F67 = createProdFeatureHandler({
	featureId: "R19-F67",
	schema: r19F67Schema,
	defaultRepository: createR19F67Repository(),
	sseEnabled: false,
	sseEventName: "r19.f67.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F67({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
