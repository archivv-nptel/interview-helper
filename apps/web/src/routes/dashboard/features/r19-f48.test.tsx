import { describe, expect, it } from "vite-plus/test";
import { R19_F48_ENDPOINT, R19F48Studio } from "./r19-f48";

describe("R19F48Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F48Studio).toBe("function");
		expect(R19_F48_ENDPOINT).toBe("/api/v2/prod/f48-university-portal");
	});
});
