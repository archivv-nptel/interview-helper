import { z } from "zod";
// @boundaries-ignore Isolated R19-F68 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F68 } from "../../../../../vitagraph/features/r19-f68";
import { createR19F68Repository } from "../../repositories/features/r19-f68-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F68_ROUTE_PATHS = [
	"/api/v2/interview_helper/dynamic-portfolio-analytics-recruiter-heatmap",
	"/api/v2/prod/f68-portfolio-heatmap",
] as const;

export const r19F68Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F68 = createProdFeatureHandler({
	featureId: "R19-F68",
	schema: r19F68Schema,
	defaultRepository: createR19F68Repository(),
	sseEnabled: true,
	sseEventName: "r19.f68.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F68({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
