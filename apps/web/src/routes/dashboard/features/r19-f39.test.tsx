import { describe, expect, it } from "vite-plus/test";
import { R19_F39_ENDPOINT, R19F39Studio } from "./r19-f39";

describe("R19F39Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F39Studio).toBe("function");
		expect(R19_F39_ENDPOINT).toBe("/api/v2/prod/f39-standalone-desktop");
	});
});
