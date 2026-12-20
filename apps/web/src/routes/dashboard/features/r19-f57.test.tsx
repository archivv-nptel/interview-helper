import { describe, expect, it } from "vite-plus/test";
import { R19_F57_ENDPOINT, R19F57Studio } from "./r19-f57";

describe("R19F57Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F57Studio).toBe("function");
		expect(R19_F57_ENDPOINT).toBe("/api/v2/prod/f57-career-mobility-graph");
	});
});
