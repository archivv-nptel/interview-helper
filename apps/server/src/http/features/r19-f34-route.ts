import { z } from "zod";
// @boundaries-ignore Isolated R19-F34 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F34 } from "../../../../../vitagraph/features/r19-f34";
import { createR19F34Repository } from "../../repositories/features/r19-f34-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F34_ROUTE_PATHS = [
	"/api/v2/interview_helper/offline-first-responsive-pwa-push-alerts",
	"/api/v2/prod/f34-offline-pwa-sync",
] as const;

export const r19F34Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F34 = createProdFeatureHandler({
	featureId: "R19-F34",
	schema: r19F34Schema,
	defaultRepository: createR19F34Repository(),
	sseEnabled: true,
	sseEventName: "r19.f34.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F34({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
