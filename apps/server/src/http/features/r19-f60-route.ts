import { z } from "zod";
// @boundaries-ignore Isolated R19-F60 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F60 } from "../../../../../vitagraph/features/r19-f60";
import { createR19F60Repository } from "../../repositories/features/r19-f60-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F60_ROUTE_PATHS = [
	"/api/v2/interview_helper/seamless-handoff-to-r06-interview-prep-r04",
	"/api/v2/prod/f60-r06-r04-handoff",
] as const;

export const r19F60Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F60 = createProdFeatureHandler({
	featureId: "R19-F60",
	schema: r19F60Schema,
	defaultRepository: createR19F60Repository(),
	sseEnabled: false,
	sseEventName: "r19.f60.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F60({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
