import { z } from "zod";
// @boundaries-ignore Isolated R19-F76 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F76 } from "../../../../../vitagraph/features/r19-f76";
import { createR19F76Repository } from "../../repositories/features/r19-f76-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F76_ROUTE_PATHS = [
	"/api/v2/interview_helper/verified-micro-project-skill-assessment-badges",
	"/api/v2/prod/f76-micro-project-badges",
] as const;

export const r19F76Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F76 = createProdFeatureHandler({
	featureId: "R19-F76",
	schema: r19F76Schema,
	defaultRepository: createR19F76Repository(),
	sseEnabled: false,
	sseEventName: "r19.f76.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F76({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
