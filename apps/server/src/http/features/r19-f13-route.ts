import { z } from "zod";
// @boundaries-ignore Isolated R19-F13 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F13 } from "../../../../../vitagraph/features/r19-f13";
import { createR19F13Repository } from "../../repositories/features/r19-f13-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F13_ROUTE_PATHS = [
	"/api/v2/interview_helper/r03-cloudevents-durable-workflow-bridge",
	"/api/v2/prod/f13-cloudevents-workflow",
] as const;

export const r19F13Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F13 = createProdFeatureHandler({
	featureId: "R19-F13",
	schema: r19F13Schema,
	defaultRepository: createR19F13Repository(),
	sseEnabled: true,
	sseEventName: "r19.f13.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F13({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
