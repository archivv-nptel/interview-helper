import { z } from "zod";
// @boundaries-ignore Isolated R19-F26 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F26 } from "../../../../../vitagraph/features/r19-f26";
import { createR19F26Repository } from "../../repositories/features/r19-f26-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F26_ROUTE_PATHS = [
	"/api/v2/interview_helper/r25-branded-email-edge-inbound-reply-pipe",
	"/api/v2/prod/f26-branded-email-edge",
] as const;

export const r19F26Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F26 = createProdFeatureHandler({
	featureId: "R19-F26",
	schema: r19F26Schema,
	defaultRepository: createR19F26Repository(),
	sseEnabled: false,
	sseEventName: "r19.f26.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F26({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
