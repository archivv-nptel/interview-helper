import { z } from "zod";
// @boundaries-ignore Isolated R19-F51 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F51 } from "../../../../../vitagraph/features/r19-f51";
import { createR19F51Repository } from "../../repositories/features/r19-f51-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F51_ROUTE_PATHS = [
	"/api/v2/interview_helper/browser-extension-1-click-jd-capture-autofill",
	"/api/v2/prod/f51-extension-autofill",
] as const;

export const r19F51Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F51 = createProdFeatureHandler({
	featureId: "R19-F51",
	schema: r19F51Schema,
	defaultRepository: createR19F51Repository(),
	sseEnabled: false,
	sseEventName: "r19.f51.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F51({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
