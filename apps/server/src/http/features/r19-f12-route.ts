import { z } from "zod";
// @boundaries-ignore Isolated R19-F12 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F12 } from "../../../../../vitagraph/features/r19-f12";
import { createR19F12Repository } from "../../repositories/features/r19-f12-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F12_ROUTE_PATHS = [
	"/api/v2/interview_helper/typed-mcp-server-tool-schema-contract",
	"/api/v2/prod/f12-mcp-tool-contract",
] as const;

export const r19F12Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F12 = createProdFeatureHandler({
	featureId: "R19-F12",
	schema: r19F12Schema,
	defaultRepository: createR19F12Repository(),
	sseEnabled: false,
	sseEventName: "r19.f12.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F12({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
