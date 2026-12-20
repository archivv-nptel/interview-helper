import { z } from "zod";
// @boundaries-ignore Isolated R19-F52 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F52 } from "../../../../../vitagraph/features/r19-f52";
import { createR19F52Repository } from "../../repositories/features/r19-f52-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F52_ROUTE_PATHS = [
	"/api/v2/interview_helper/collaborative-advisor-mentor-crdt-review-mode",
	"/api/v2/prod/f52-mentor-crdt-review",
] as const;

export const r19F52Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F52 = createProdFeatureHandler({
	featureId: "R19-F52",
	schema: r19F52Schema,
	defaultRepository: createR19F52Repository(),
	sseEnabled: true,
	sseEventName: "r19.f52.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F52({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
