import { describe, expect, it } from "vite-plus/test";
import {
	buildCloudEvent10,
	decryptAes256Gcm,
	encryptAes256Gcm,
	formatSseEvent,
	hmacSha256Hex,
	SlidingWindowCircuitBreaker,
	TenantTokenBucketLimiter,
	validateAcyclicDag,
	verifyHmacSha256Hex,
} from "../index";

describe("vitagraph/prod-foundation-core", () => {
	it("verifies real AES-256-GCM round-trip, HMAC-SHA256 timing-safe check, CloudEvents 1.0, and SSE", () => {
		const secret = "foundation-test-secret-key-32bytes";
		const env = encryptAes256Gcm("career-payload", secret);
		expect(decryptAes256Gcm(env, secret)).toBe("career-payload");

		const sig = hmacSha256Hex(secret, "canonical-body");
		expect(verifyHmacSha256Hex(secret, "canonical-body", sig)).toBe(true);
		expect(verifyHmacSha256Hex(secret, "tampered", sig)).toBe(false);

		const ce = buildCloudEvent10({
			featureId: "R19-F01",
			tenantId: "t1",
			eventType: "interview_helper.test",
			data: { ok: true },
		});
		expect(ce.specversion).toBe("1.0");
		expect(formatSseEvent("update", { ok: true }, ce.id)).toContain("event: update");
	});

	it("validates acyclic DAGs, rejects cycles, and enforces circuit breaker + token bucket", () => {
		expect(validateAcyclicDag(["a", "b"], [{ from: "a", to: "b" }])).toEqual(["a", "b"]);
		expect(() =>
			validateAcyclicDag(
				["a", "b"],
				[
					{ from: "a", to: "b" },
					{ from: "b", to: "a" },
				],
			),
		).toThrow(/DAG cycle/i);

		const cb = new SlidingWindowCircuitBreaker({ threshold: 5, windowMs: 30_000, cooldownMs: 30_000 });
		const t0 = 1_000_000;
		for (let i = 0; i < 5; i += 1) cb.recordFailure("f", t0 + i * 10);
		expect(cb.isOpen("f", t0 + 100)).toBe(true);
		expect(cb.isOpen("f", t0 + 31_000)).toBe(false);

		const limiter = new TenantTokenBucketLimiter({ capacity: 1, refillPerSec: 1 });
		expect(limiter.consume("t1", 1, t0).allowed).toBe(true);
		expect(limiter.consume("t1", 1, t0).allowed).toBe(false);
	});
});
