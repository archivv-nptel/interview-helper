import { describe, expect, it } from "vite-plus/test";
import { R19_F21_ENDPOINT, R19F21Studio } from "./r19-f21";

describe("R19F21Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F21Studio).toBe("function");
		expect(R19_F21_ENDPOINT).toBe("/api/v2/prod/f21-edge-caching");
	});
});
