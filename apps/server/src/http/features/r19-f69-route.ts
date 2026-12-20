import { z } from "zod";
// @boundaries-ignore Isolated R19-F69 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F69 } from "../../../../../vitagraph/features/r19-f69";
import { createR19F69Repository } from "../../repositories/features/r19-f69-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F69_ROUTE_PATHS = [
	"/api/v2/interview_helper/automated-ats-schema-regression-a-b-lab",
	"/api/v2/prod/f69-ats-ab-lab",
] as const;

export const r19F69Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F69 = createProdFeatureHandler({
	featureId: "R19-F69",
	schema: r19F69Schema,
	defaultRepository: createR19F69Repository(),
	sseEnabled: false,
	sseEventName: "r19.f69.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F69({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
