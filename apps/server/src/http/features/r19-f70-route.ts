import { z } from "zod";
// @boundaries-ignore Isolated R19-F70 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F70 } from "../../../../../vitagraph/features/r19-f70";
import { createR19F70Repository } from "../../repositories/features/r19-f70-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F70_ROUTE_PATHS = [
	"/api/v2/interview_helper/healthcare-chw-credential-wallet-sync-r39",
	"/api/v2/prod/f70-health-cred-wallet",
] as const;

export const r19F70Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F70 = createProdFeatureHandler({
	featureId: "R19-F70",
	schema: r19F70Schema,
	defaultRepository: createR19F70Repository(),
	sseEnabled: false,
	sseEventName: "r19.f70.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F70({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
