import { z } from "zod";
// @boundaries-ignore Isolated R19-F55 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F55 } from "../../../../../vitagraph/features/r19-f55";
import { createR19F55Repository } from "../../repositories/features/r19-f55-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F55_ROUTE_PATHS = [
	"/api/v2/interview_helper/blind-hiring-pii-redacted-recruiter-profiles",
	"/api/v2/prod/f55-blind-hiring-pii",
] as const;

export const r19F55Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F55 = createProdFeatureHandler({
	featureId: "R19-F55",
	schema: r19F55Schema,
	defaultRepository: createR19F55Repository(),
	sseEnabled: false,
	sseEventName: "r19.f55.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F55({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
