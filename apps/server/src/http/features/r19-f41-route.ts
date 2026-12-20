import { z } from "zod";
// @boundaries-ignore Isolated R19-F41 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F41 } from "../../../../../vitagraph/features/r19-f41";
import { createR19F41Repository } from "../../repositories/features/r19-f41-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F41_ROUTE_PATHS = [
	"/api/v2/interview_helper/canonical-json-ld-1-1-career-graph-schema",
	"/api/v2/prod/f41-jsonld-career-graph",
] as const;

export const r19F41Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F41 = createProdFeatureHandler({
	featureId: "R19-F41",
	schema: r19F41Schema,
	defaultRepository: createR19F41Repository(),
	sseEnabled: false,
	sseEventName: "r19.f41.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F41({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
