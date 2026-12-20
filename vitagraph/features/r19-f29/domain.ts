import {
	buildCloudEvent10,
	type CloudEvent10,
	type DagEdge,
	encryptAes256Gcm,
	type EncryptedEnvelope,
	formatSseEvent,
	hmacSha256Hex,
	sha256Hex,
	validateAcyclicDag,
} from "../../prod-foundation-core";

export interface R19F29Input {
	tenantId: string;
	subjectId: string;
	summary: string;
	attributes?: Record<string, string | number | boolean> | undefined;
	workflowSteps?: string[] | undefined;
	dependencyEdges?: DagEdge[] | undefined;
	encryptPayload?: boolean | undefined;
}

export interface R19F29Result {
	featureId: "R19-F29";
	subjectId: string;
	payloadDigestSha256: string;
	executionOrder: string[];
	sealedEnvelope?: EncryptedEnvelope | undefined;
	sseFrame?: string | undefined;
	auditChecksum: string;
	cloudEvent: CloudEvent10;
}

export function executeR19F29(input: R19F29Input, hmacSecret: string): R19F29Result {
	if (input.subjectId.trim().length < 2) {
		throw new Error("subjectId must be at least 2 characters");
	}
	if (input.summary.trim().length < 5) {
		throw new Error("summary must be at least 5 characters");
	}
	const steps = input.workflowSteps && input.workflowSteps.length > 0 ? input.workflowSteps : ["validate", "seal"];
	const executionOrder = validateAcyclicDag(steps, input.dependencyEdges ?? []);
	const canonical = JSON.stringify({
		featureId: "R19-F29",
		tenantId: input.tenantId,
		subjectId: input.subjectId,
		summary: input.summary,
		executionOrder,
	});
	const payloadDigestSha256 = sha256Hex(canonical);
	const sealedEnvelope = input.encryptPayload
		? encryptAes256Gcm(canonical, `${hmacSecret}:${input.tenantId}`)
		: undefined;
	const auditChecksum = hmacSha256Hex(hmacSecret, `${payloadDigestSha256}:${executionOrder.join(",")}`);
	const cloudEvent = buildCloudEvent10({
		featureId: "R19-F29",
		tenantId: input.tenantId,
		eventType: "interview_helper.r19_f29.executed",
		data: { subjectId: input.subjectId, payloadDigestSha256, auditChecksum },
	});
	const sseFrame = formatSseEvent(
		"r19.f29.update",
		{ subjectId: input.subjectId, executionOrder, auditChecksum },
		cloudEvent.id,
	);
	return {
		featureId: "R19-F29",
		subjectId: input.subjectId,
		payloadDigestSha256,
		executionOrder,
		sealedEnvelope,
		sseFrame,
		auditChecksum,
		cloudEvent,
	};
}
