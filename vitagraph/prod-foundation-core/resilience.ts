import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export interface EncryptedEnvelope {
	algorithm: "aes-256-gcm";
	ivHex: string;
	authTagHex: string;
	ciphertextHex: string;
}

export interface CloudEvent10<T = Record<string, unknown>> {
	specversion: "1.0";
	id: string;
	source: string;
	type: string;
	subject: string;
	time: string;
	datacontenttype: "application/json";
	data: T;
}

export interface DagEdge {
	from: string;
	to: string;
}

export function sha256Hex(input: string): string {
	return createHash("sha256").update(input, "utf8").digest("hex");
}

export function hmacSha256Hex(secret: string, payload: string): string {
	return createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function verifyHmacSha256Hex(secret: string, payload: string, expectedHex: string): boolean {
	const actualHex = hmacSha256Hex(secret, payload);
	const actualBuf = Buffer.from(actualHex, "hex");
	const expectedBuf = Buffer.from(expectedHex, "hex");
	if (actualBuf.length === 0 || actualBuf.length !== expectedBuf.length) return false;
	return timingSafeEqual(actualBuf, expectedBuf);
}

export function encryptAes256Gcm(plaintext: string, keyMaterial: string): EncryptedEnvelope {
	const key = createHash("sha256").update(keyMaterial, "utf8").digest();
	const iv = randomBytes(12);
	const cipher = createCipheriv("aes-256-gcm", key, iv);
	const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
	const authTag = cipher.getAuthTag();
	return {
		algorithm: "aes-256-gcm",
		ivHex: iv.toString("hex"),
		authTagHex: authTag.toString("hex"),
		ciphertextHex: encrypted.toString("hex"),
	};
}

export function decryptAes256Gcm(envelope: EncryptedEnvelope, keyMaterial: string): string {
	const key = createHash("sha256").update(keyMaterial, "utf8").digest();
	const iv = Buffer.from(envelope.ivHex, "hex");
	const authTag = Buffer.from(envelope.authTagHex, "hex");
	const ciphertext = Buffer.from(envelope.ciphertextHex, "hex");
	const decipher = createDecipheriv("aes-256-gcm", key, iv);
	decipher.setAuthTag(authTag);
	const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
	return decrypted.toString("utf8");
}

export function buildCloudEvent10<T extends Record<string, unknown>>(params: {
	featureId: string;
	tenantId: string;
	eventType: string;
	data: T;
	nowMs?: number | undefined;
}): CloudEvent10<T> {
	const nowIso = new Date(params.nowMs ?? Date.now()).toISOString();
	const id = `ce_${sha256Hex(`${params.featureId}:${params.tenantId}:${params.eventType}:${nowIso}:${JSON.stringify(params.data)}`).slice(0, 24)}`;
	return {
		specversion: "1.0",
		id,
		source: `/interview-helper/prod/${params.featureId.toLowerCase()}`,
		type: params.eventType,
		subject: `tenant:${params.tenantId}`,
		time: nowIso,
		datacontenttype: "application/json",
		data: params.data,
	};
}

export function formatSseEvent(eventName: string, data: Record<string, unknown>, id?: string | undefined): string {
	const lines: string[] = [];
	if (id) lines.push(`id: ${id}`);
	lines.push(`event: ${eventName}`);
	lines.push(`data: ${JSON.stringify(data)}`);
	return `${lines.join("\n")}\n\n`;
}

export function validateAcyclicDag(nodes: string[], edges: DagEdge[]): string[] {
	const uniqueNodes = Array.from(new Set(nodes));
	const inDegree = new Map<string, number>();
	const adj = new Map<string, string[]>();

	for (const node of uniqueNodes) {
		inDegree.set(node, 0);
		adj.set(node, []);
	}
	for (const edge of edges) {
		if (!inDegree.has(edge.from)) {
			inDegree.set(edge.from, 0);
			adj.set(edge.from, []);
		}
		if (!inDegree.has(edge.to)) {
			inDegree.set(edge.to, 0);
			adj.set(edge.to, []);
		}
		adj.get(edge.from)?.push(edge.to);
		inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1);
	}

	const queue: string[] = [];
	for (const [node, deg] of inDegree.entries()) {
		if (deg === 0) queue.push(node);
	}

	const order: string[] = [];
	while (queue.length > 0) {
		const current = queue.shift() as string;
		order.push(current);
		for (const next of adj.get(current) ?? []) {
			const nextDeg = (inDegree.get(next) ?? 0) - 1;
			inDegree.set(next, nextDeg);
			if (nextDeg === 0) queue.push(next);
		}
	}

	if (order.length !== inDegree.size) {
		throw new Error("DAG cycle detected in dependency graph");
	}
	return order;
}

export class SlidingWindowCircuitBreaker {
	private readonly failuresByKey = new Map<string, number[]>();
	private readonly openedUntilByKey = new Map<string, number>();
	private readonly threshold: number;
	private readonly windowMs: number;
	private readonly cooldownMs: number;

	constructor(options?: {
		threshold?: number | undefined;
		windowMs?: number | undefined;
		cooldownMs?: number | undefined;
	}) {
		this.threshold = options?.threshold ?? 5;
		this.windowMs = options?.windowMs ?? 30_000;
		this.cooldownMs = options?.cooldownMs ?? 30_000;
	}

	isOpen(key: string, nowMs = Date.now()): boolean {
		const openedUntil = this.openedUntilByKey.get(key) ?? 0;
		if (openedUntil > nowMs) return true;
		if (openedUntil > 0 && openedUntil <= nowMs) this.openedUntilByKey.delete(key);
		return false;
	}

	recordFailure(key: string, nowMs = Date.now()): void {
		const cutoff = nowMs - this.windowMs;
		const recent = (this.failuresByKey.get(key) ?? []).filter((ts) => ts >= cutoff);
		recent.push(nowMs);
		this.failuresByKey.set(key, recent);
		if (recent.length >= this.threshold) {
			this.openedUntilByKey.set(key, nowMs + this.cooldownMs);
		}
	}

	recordSuccess(key: string): void {
		this.failuresByKey.delete(key);
		this.openedUntilByKey.delete(key);
	}
}

export class TenantTokenBucketLimiter {
	private readonly buckets = new Map<string, { tokens: number; lastRefillMs: number }>();
	private readonly capacity: number;
	private readonly refillPerSec: number;

	constructor(options?: { capacity?: number | undefined; refillPerSec?: number | undefined }) {
		this.capacity = options?.capacity ?? 60;
		this.refillPerSec = options?.refillPerSec ?? 2;
	}

	consume(
		tenantId: string,
		cost = 1,
		nowMs = Date.now(),
	): { allowed: boolean; remaining: number; retryAfterSec: number } {
		const existing = this.buckets.get(tenantId) ?? { tokens: this.capacity, lastRefillMs: nowMs };
		const elapsedSec = Math.max(0, (nowMs - existing.lastRefillMs) / 1000);
		const refilled = Math.min(this.capacity, existing.tokens + elapsedSec * this.refillPerSec);
		if (refilled < cost) {
			const retryAfterSec = Math.max(1, Math.ceil((cost - refilled) / Math.max(0.1, this.refillPerSec)));
			this.buckets.set(tenantId, { tokens: refilled, lastRefillMs: nowMs });
			return { allowed: false, remaining: Math.floor(refilled), retryAfterSec };
		}
		const remaining = refilled - cost;
		this.buckets.set(tenantId, { tokens: remaining, lastRefillMs: nowMs });
		return { allowed: true, remaining: Math.floor(remaining), retryAfterSec: 0 };
	}
}
