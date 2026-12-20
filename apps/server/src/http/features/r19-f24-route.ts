import { z } from "zod";
// @boundaries-ignore Isolated R19-F24 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F24 } from "../../../../../vitagraph/features/r19-f24";
import { createR19F24Repository } from "../../repositories/features/r19-f24-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F24_ROUTE_PATHS = [
	"/api/v2/interview_helper/r01-deterministic-pdf-branded-report-export",
	"/api/v2/prod/f24-branded-pdf",
] as const;

export const r19F24Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F24 = createProdFeatureHandler({
	featureId: "R19-F24",
	schema: r19F24Schema,
	defaultRepository: createR19F24Repository(),
	sseEnabled: false,
	sseEventName: "r19.f24.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F24({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
