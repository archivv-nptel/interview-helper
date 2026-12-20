import { z } from "zod";
// @boundaries-ignore Isolated R19-F11 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F11 } from "../../../../../vitagraph/features/r19-f11";
import { createR19F11Repository } from "../../repositories/features/r19-f11-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F11_ROUTE_PATHS = [
	"/api/v2/interview_helper/r07-telemetry-error-usage-metering-hook",
	"/api/v2/prod/f11-telemetry-metering",
] as const;

export const r19F11Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F11 = createProdFeatureHandler({
	featureId: "R19-F11",
	schema: r19F11Schema,
	defaultRepository: createR19F11Repository(),
	sseEnabled: false,
	sseEventName: "r19.f11.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F11({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
