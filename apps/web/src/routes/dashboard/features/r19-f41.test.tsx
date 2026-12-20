import { describe, expect, it } from "vite-plus/test";
import { R19_F41_ENDPOINT, R19F41Studio } from "./r19-f41";

describe("R19F41Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F41Studio).toBe("function");
		expect(R19_F41_ENDPOINT).toBe("/api/v2/prod/f41-jsonld-career-graph");
	});
});
