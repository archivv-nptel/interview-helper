import { describe, expect, it } from "vite-plus/test";
import { R19_F65_ENDPOINT, R19F65Studio } from "./r19-f65";

describe("R19F65Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F65Studio).toBe("function");
		expect(R19_F65_ENDPOINT).toBe("/api/v2/prod/f65-comp-benchmark");
	});
});
