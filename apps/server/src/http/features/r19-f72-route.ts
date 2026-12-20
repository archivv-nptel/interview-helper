import { z } from "zod";
// @boundaries-ignore Isolated R19-F72 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F72 } from "../../../../../vitagraph/features/r19-f72";
import { createR19F72Repository } from "../../repositories/features/r19-f72-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F72_ROUTE_PATHS = [
	"/api/v2/interview_helper/outplacement-layoff-transition-enterprise-pack",
	"/api/v2/prod/f72-outplacement-pack",
] as const;

export const r19F72Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F72 = createProdFeatureHandler({
	featureId: "R19-F72",
	schema: r19F72Schema,
	defaultRepository: createR19F72Repository(),
	sseEnabled: true,
	sseEventName: "r19.f72.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F72({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
