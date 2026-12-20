import { z } from "zod";
// @boundaries-ignore Isolated R19-F42 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F42 } from "../../../../../vitagraph/features/r19-f42";
import { createR19F42Repository } from "../../repositories/features/r19-f42-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F42_ROUTE_PATHS = [
	"/api/v2/interview_helper/zero-dark-pattern-r01-pdf-a-2b-pdf-ua-export",
	"/api/v2/prod/f42-pdfa-export",
] as const;

export const r19F42Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F42 = createProdFeatureHandler({
	featureId: "R19-F42",
	schema: r19F42Schema,
	defaultRepository: createR19F42Repository(),
	sseEnabled: false,
	sseEventName: "r19.f42.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F42({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
