import { z } from "zod";
// @boundaries-ignore Isolated R19-F06 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F06 } from "../../../../../vitagraph/features/r19-f06";
import { createR19F06Repository } from "../../repositories/features/r19-f06-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F06_ROUTE_PATHS = [
	"/api/v2/interview_helper/public-portfolio-analytics-links",
	"/api/v2/prod/f06-portfolio-analytics",
] as const;

export const r19F06Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F06 = createProdFeatureHandler({
	featureId: "R19-F06",
	schema: r19F06Schema,
	defaultRepository: createR19F06Repository(),
	sseEnabled: false,
	sseEventName: "r19.f06.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F06({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
