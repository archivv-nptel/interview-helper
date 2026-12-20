import { z } from "zod";
// @boundaries-ignore Isolated R19-F44 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F44 } from "../../../../../vitagraph/features/r19-f44";
import { createR19F44Repository } from "../../repositories/features/r19-f44-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F44_ROUTE_PATHS = [
	"/api/v2/interview_helper/multi-variant-git-style-jd-resume-branching",
	"/api/v2/prod/f44-jd-branching",
] as const;

export const r19F44Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F44 = createProdFeatureHandler({
	featureId: "R19-F44",
	schema: r19F44Schema,
	defaultRepository: createR19F44Repository(),
	sseEnabled: false,
	sseEventName: "r19.f44.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F44({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
