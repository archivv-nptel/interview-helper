import { describe, expect, it } from "vite-plus/test";
import { R19_F25_ENDPOINT, R19F25Studio } from "./r19-f25";

describe("R19F25Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F25Studio).toBe("function");
		expect(R19_F25_ENDPOINT).toBe("/api/v2/prod/f25-feature-flags");
	});
});
