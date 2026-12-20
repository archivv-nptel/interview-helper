import { z } from "zod";
// @boundaries-ignore Isolated R19-F20 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F20 } from "../../../../../vitagraph/features/r19-f20";
import { createR19F20Repository } from "../../repositories/features/r19-f20-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F20_ROUTE_PATHS = [
	"/api/v2/interview_helper/stripe-usage-metering-self-serve-billing",
	"/api/v2/prod/f20-billing-metering",
] as const;

export const r19F20Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F20 = createProdFeatureHandler({
	featureId: "R19-F20",
	schema: r19F20Schema,
	defaultRepository: createR19F20Repository(),
	sseEnabled: false,
	sseEventName: "r19.f20.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F20({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
