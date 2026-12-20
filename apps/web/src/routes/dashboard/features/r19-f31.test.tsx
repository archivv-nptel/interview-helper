import { describe, expect, it } from "vite-plus/test";
import { R19_F31_ENDPOINT, R19F31Studio } from "./r19-f31";

describe("R19F31Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F31Studio).toBe("function");
		expect(R19_F31_ENDPOINT).toBe("/api/v2/prod/f31-sovereign-bundle");
	});
});
