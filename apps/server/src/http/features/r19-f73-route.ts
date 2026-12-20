import { z } from "zod";
// @boundaries-ignore Isolated R19-F73 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F73 } from "../../../../../vitagraph/features/r19-f73";
import { createR19F73Repository } from "../../repositories/features/r19-f73-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F73_ROUTE_PATHS = [
	"/api/v2/interview_helper/mcp-server-for-personal-career-agent-access",
	"/api/v2/prod/f73-personal-mcp-access",
] as const;

export const r19F73Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F73 = createProdFeatureHandler({
	featureId: "R19-F73",
	schema: r19F73Schema,
	defaultRepository: createR19F73Repository(),
	sseEnabled: false,
	sseEventName: "r19.f73.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F73({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
