import { z } from "zod";
// @boundaries-ignore Isolated R19-F48 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F48 } from "../../../../../vitagraph/features/r19-f48";
import { createR19F48Repository } from "../../repositories/features/r19-f48-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F48_ROUTE_PATHS = [
	"/api/v2/interview_helper/university-career-center-multi-tenant-portal",
	"/api/v2/prod/f48-university-portal",
] as const;

export const r19F48Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F48 = createProdFeatureHandler({
	featureId: "R19-F48",
	schema: r19F48Schema,
	defaultRepository: createR19F48Repository(),
	sseEnabled: false,
	sseEventName: "r19.f48.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F48({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
