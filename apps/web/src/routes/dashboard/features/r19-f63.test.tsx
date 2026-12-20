import { describe, expect, it } from "vite-plus/test";
import { R19_F63_ENDPOINT, R19F63Studio } from "./r19-f63";

describe("R19F63Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F63Studio).toBe("function");
		expect(R19_F63_ENDPOINT).toBe("/api/v2/prod/f63-skills-passport");
	});
});
