import { z } from "zod";
// @boundaries-ignore Isolated R19-F22 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F22 } from "../../../../../vitagraph/features/r19-f22";
import { createR19F22Repository } from "../../repositories/features/r19-f22-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F22_ROUTE_PATHS = [
	"/api/v2/interview_helper/r11-crdt-multiplayer-co-editing-presence",
	"/api/v2/prod/f22-crdt-collab",
] as const;

export const r19F22Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F22 = createProdFeatureHandler({
	featureId: "R19-F22",
	schema: r19F22Schema,
	defaultRepository: createR19F22Repository(),
	sseEnabled: true,
	sseEventName: "r19.f22.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F22({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
