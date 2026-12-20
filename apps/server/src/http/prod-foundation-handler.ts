import type { ProdFeatureRepository } from "../repositories/prod-foundation-repository";
import type { z } from "zod";
// @boundaries-ignore Shared Foundation HTTP handler delegates resilience controls to zero-dependency vitagraph core
import { SlidingWindowCircuitBreaker, TenantTokenBucketLimiter } from "../../../../vitagraph/prod-foundation-core";
import { type AuthLookupStore, requireAuthenticatedPrincipal } from "./prod-auth-guard";

export interface ProdFeatureRouteDeps {
	repository?: ProdFeatureRepository | undefined;
	authStore?: AuthLookupStore | undefined;
	hmacSecret?: string | undefined;
	limiter?: TenantTokenBucketLimiter | undefined;
	circuitBreaker?: SlidingWindowCircuitBreaker | undefined;
}

const defaultLimiter = new TenantTokenBucketLimiter({ capacity: 60, refillPerSec: 2 });
const defaultBreaker = new SlidingWindowCircuitBreaker({ threshold: 5, windowMs: 30_000, cooldownMs: 30_000 });

async function resolveSigningSecret(explicitSecret?: string): Promise<string> {
	if (explicitSecret && explicitSecret.length >= 16) return explicitSecret;
	const { env } = await import("@reactive-resume/env/server");
	const secret = env.ENCRYPTION_SECRET || env.AUTH_SECRET;
	if (!secret || secret.length < 16) {
		throw new Error("Server signing secret is not configured");
	}
	return secret;
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "no-store",
			...extraHeaders,
		},
	});
}

export function createProdFeatureHandler<TInput extends Record<string, unknown>>(config: {
	featureId: string;
	schema: z.ZodType<TInput>;
	defaultRepository: ProdFeatureRepository;
	sseEnabled?: boolean | undefined;
	sseEventName?: string | undefined;
	evaluate: (
		input: TInput,
		tenantId: string,
		secret: string,
	) => {
		resultJson: Record<string, unknown>;
		auditChecksum: string;
		cloudEventId: string;
		sseFrame?: string | undefined;
	};
}) {
	return async function handleFeatureRequest(request: Request, deps?: ProdFeatureRouteDeps): Promise<Response> {
		const authOpts: { store?: AuthLookupStore; signingSecret?: string } = {};
		if (deps?.authStore) authOpts.store = deps.authStore;
		if (deps?.hmacSecret) authOpts.signingSecret = deps.hmacSecret;
		const auth = await requireAuthenticatedPrincipal(request, authOpts);
		if (!auth.ok) return auth.response;

		const { tenantId, actorId } = auth.principal;
		const repo = deps?.repository ?? config.defaultRepository;
		const limiter = deps?.limiter ?? defaultLimiter;
		const breaker = deps?.circuitBreaker ?? defaultBreaker;

		const rate = limiter.consume(`${tenantId}:${config.featureId}`);
		if (!rate.allowed) {
			return jsonResponse(
				{ error: "Rate limit exceeded", featureId: config.featureId, retryAfterSec: rate.retryAfterSec },
				429,
				{ "Retry-After": String(rate.retryAfterSec) },
			);
		}

		if (breaker.isOpen(config.featureId)) {
			return jsonResponse({ error: "Circuit breaker open", featureId: config.featureId, status: "degraded" }, 503);
		}

		const url = new URL(request.url);
		const acceptHeader = request.headers.get("accept") ?? "";

		try {
			if (request.method === "GET") {
				const rows = await repo.listActiveByTenant(tenantId);
				if (
					config.sseEnabled &&
					(acceptHeader.includes("text/event-stream") || url.searchParams.get("stream") === "sse")
				) {
					const latestFrame =
						(rows[0]?.resultJson?.sseFrame as string | undefined) ??
						`event: ${config.sseEventName ?? "feature.heartbeat"}\ndata: ${JSON.stringify({ featureId: config.featureId, tenantId, count: rows.length })}\n\n`;
					return new Response(latestFrame, {
						status: 200,
						headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" },
					});
				}
				return jsonResponse({ featureId: config.featureId, tenantId, count: rows.length, items: rows }, 200);
			}

			if (request.method === "POST") {
				const rawBody = await request.json().catch(() => null);
				const parsed = config.schema.safeParse(rawBody);
				if (!parsed.success) {
					return jsonResponse({ error: "Validation failed", details: parsed.error.flatten() }, 400);
				}

				const idempotencyKey =
					request.headers.get("idempotency-key")?.trim() ||
					`idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
				const existing = await repo.findByIdempotencyKey(tenantId, idempotencyKey);
				if (existing) {
					return jsonResponse({ featureId: config.featureId, idempotentReplay: true, item: existing }, 200);
				}

				const startedAt = Date.now();
				const secret = await resolveSigningSecret(deps?.hmacSecret);
				const evaluated = config.evaluate(parsed.data, tenantId, secret);
				const created = await repo.createStateWithLedger({
					tenantId,
					actorId,
					idempotencyKey,
					payloadJson: parsed.data,
					resultJson: evaluated.resultJson,
					auditChecksum: evaluated.auditChecksum,
					cloudEventId: evaluated.cloudEventId,
					latencyMs: Date.now() - startedAt,
				});
				breaker.recordSuccess(config.featureId);

				if (config.sseEnabled && acceptHeader.includes("text/event-stream") && evaluated.sseFrame) {
					return new Response(evaluated.sseFrame, {
						status: 201,
						headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" },
					});
				}
				return jsonResponse({ featureId: config.featureId, item: created }, 201);
			}

			if (request.method === "PATCH") {
				const rawBody = (await request.json().catch(() => null)) as {
					id?: unknown;
					expectedVersion?: unknown;
					payload?: unknown;
				} | null;
				if (
					!rawBody ||
					typeof rawBody.id !== "string" ||
					rawBody.id.length === 0 ||
					typeof rawBody.expectedVersion !== "number" ||
					!Number.isInteger(rawBody.expectedVersion) ||
					rawBody.expectedVersion < 1
				) {
					return jsonResponse({ error: "Validation failed: id and integer expectedVersion >= 1 required" }, 400);
				}
				const payloadParsed = config.schema.safeParse(rawBody.payload);
				if (!payloadParsed.success) {
					return jsonResponse({ error: "Payload validation failed", details: payloadParsed.error.flatten() }, 400);
				}
				const secret = await resolveSigningSecret(deps?.hmacSecret);
				const evaluated = config.evaluate(payloadParsed.data, tenantId, secret);
				const updated = await repo.updateWithOptimisticLock(tenantId, rawBody.id, rawBody.expectedVersion, {
					payloadJson: payloadParsed.data,
					resultJson: evaluated.resultJson,
					auditChecksum: evaluated.auditChecksum,
				});
				if (!updated) {
					return jsonResponse(
						{ error: "Optimistic lock conflict or record not found", expectedVersion: rawBody.expectedVersion },
						409,
					);
				}
				breaker.recordSuccess(config.featureId);
				return jsonResponse({ featureId: config.featureId, item: updated }, 200);
			}

			if (request.method === "DELETE") {
				const idFromQuery = url.searchParams.get("id");
				const rawBody = idFromQuery
					? { id: idFromQuery }
					: ((await request.json().catch(() => null)) as { id?: unknown } | null);
				if (!rawBody || typeof rawBody.id !== "string" || rawBody.id.length === 0) {
					return jsonResponse({ error: "Validation failed: id required" }, 400);
				}
				const deleted = await repo.softDeleteByTenant(tenantId, rawBody.id);
				if (!deleted) {
					return jsonResponse({ error: "Record not found", id: rawBody.id }, 404);
				}
				return jsonResponse(
					{ featureId: config.featureId, deleted: true, id: rawBody.id, usageLedgerRefunded: false },
					200,
				);
			}

			return jsonResponse({ error: "Method not allowed" }, 405);
		} catch (error) {
			const message = error instanceof Error ? error.message : "Domain evaluation failed";
			if (/DAG cycle|required|invalid|blocked|quarantined|rejected|must be|PHI|plaintext|consent|HITL/i.test(message)) {
				return jsonResponse({ error: message, featureId: config.featureId }, 400);
			}
			breaker.recordFailure(config.featureId);
			return jsonResponse({ error: message, featureId: config.featureId }, 500);
		}
	};
}
