import { z } from "zod";
// @boundaries-ignore Isolated R19-F33 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F33 } from "../../../../../vitagraph/features/r19-f33";
import { createR19F33Repository } from "../../repositories/features/r19-f33-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F33_ROUTE_PATHS = [
	"/api/v2/interview_helper/full-i18n-rtl-regional-compliance-pack",
	"/api/v2/prod/f33-i18n-rtl-pack",
] as const;

export const r19F33Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F33 = createProdFeatureHandler({
	featureId: "R19-F33",
	schema: r19F33Schema,
	defaultRepository: createR19F33Repository(),
	sseEnabled: false,
	sseEventName: "r19.f33.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F33({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
