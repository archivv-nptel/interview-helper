import { z } from "zod";
// @boundaries-ignore Isolated R19-F04 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F04 } from "../../../../../vitagraph/features/r19-f04";
import { createR19F04Repository } from "../../repositories/features/r19-f04-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F04_ROUTE_PATHS = [
	"/api/v2/interview_helper/r01-gotenberg-high-speed-pdf-export",
	"/api/v2/prod/f04-gotenberg-pdf",
] as const;

export const r19F04Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F04 = createProdFeatureHandler({
	featureId: "R19-F04",
	schema: r19F04Schema,
	defaultRepository: createR19F04Repository(),
	sseEnabled: false,
	sseEventName: "r19.f04.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F04({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
