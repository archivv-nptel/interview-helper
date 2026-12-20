import { z } from "zod";
// @boundaries-ignore Isolated R19-F27 HTTP route delegates domain logic to zero-dependency vitagraph core
import { executeR19F27 } from "../../../../../vitagraph/features/r19-f27";
import { createR19F27Repository } from "../../repositories/features/r19-f27-repository";
import { createProdFeatureHandler } from "../prod-foundation-handler";

export const R19_F27_ROUTE_PATHS = [
	"/api/v2/interview_helper/sso-saml-oidc-scim-immutable-audit-log",
	"/api/v2/prod/f27-sso-scim-audit",
] as const;

export const r19F27Schema = z.object({
	subjectId: z.string().min(2),
	summary: z.string().min(5),
	attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
	workflowSteps: z.array(z.string().min(1)).optional(),
	dependencyEdges: z.array(z.object({ from: z.string().min(1), to: z.string().min(1) })).optional(),
	encryptPayload: z.boolean().optional(),
});

export const handleR19F27 = createProdFeatureHandler({
	featureId: "R19-F27",
	schema: r19F27Schema,
	defaultRepository: createR19F27Repository(),
	sseEnabled: false,
	sseEventName: "r19.f27.update",
	evaluate: (input, tenantId, secret) => {
		const res = executeR19F27({ ...input, tenantId }, secret);
		return {
			resultJson: res as unknown as Record<string, unknown>,
			auditChecksum: res.auditChecksum,
			cloudEventId: res.cloudEvent.id,
			sseFrame: res.sseFrame,
		};
	},
});
