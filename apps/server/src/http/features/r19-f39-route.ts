import { z } from "zod";
// @boundaries-ignore Isolated R19-F39 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F39 } from "../../../../../vitagraph/features/r19-f39";
import { createR19F39Repository } from "../../repositories/features/r19-f39-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F39_ROUTE_PATHS = [
	"/api/v2/interview_helper/standalone-desktop-application",
	"/api/v2/prod/f39-standalone-desktop",
] as const;

export const r19F39Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F39 = createProdFeatureHandler({
	featureId: "R19-F39",
	schema: r19F39Schema,
	defaultRepository: createR19F39Repository(),
	sseEnabled: false,
	sseEventName: "r19.f39.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F39({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
