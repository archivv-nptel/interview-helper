import { z } from "zod";
// @boundaries-ignore Isolated R19-F02 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F02 } from "../../../../../vitagraph/features/r19-f02";
import { createR19F02Repository } from "../../repositories/features/r19-f02-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F02_ROUTE_PATHS = [
	"/api/v2/interview_helper/ats-verified-deterministic-templates",
	"/api/v2/prod/f02-ats-templates",
] as const;

export const r19F02Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F02 = createProdFeatureHandler({
	featureId: "R19-F02",
	schema: r19F02Schema,
	defaultRepository: createR19F02Repository(),
	sseEnabled: false,
	sseEventName: "r19.f02.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F02({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
