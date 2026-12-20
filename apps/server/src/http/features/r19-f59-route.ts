import { z } from "zod";
// @boundaries-ignore Isolated R19-F59 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F59 } from "../../../../../vitagraph/features/r19-f59";
import { createR19F59Repository } from "../../repositories/features/r19-f59-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F59_ROUTE_PATHS = [
	"/api/v2/interview_helper/application-pipeline-kanban-r25-email-sync",
	"/api/v2/prod/f59-application-kanban",
] as const;

export const r19F59Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F59 = createProdFeatureHandler({
	featureId: "R19-F59",
	schema: r19F59Schema,
	defaultRepository: createR19F59Repository(),
	sseEnabled: true,
	sseEventName: "r19.f59.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F59({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
