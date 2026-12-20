import { z } from "zod";
// @boundaries-ignore Isolated R19-F35 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F35 } from "../../../../../vitagraph/features/r19-f35";
import { createR19F35Repository } from "../../repositories/features/r19-f35-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F35_ROUTE_PATHS = [
	"/api/v2/interview_helper/self-optimizing-autonomous-domain-agent-v2",
	"/api/v2/prod/f35-autonomous-agent-v2",
] as const;

export const r19F35Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F35 = createProdFeatureHandler({
	featureId: "R19-F35",
	schema: r19F35Schema,
	defaultRepository: createR19F35Repository(),
	sseEnabled: true,
	sseEventName: "r19.f35.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F35({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
