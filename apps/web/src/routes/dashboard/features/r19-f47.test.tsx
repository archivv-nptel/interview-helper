import { describe, expect, it } from "vite-plus/test";
import { R19_F47_ENDPOINT, R19F47Studio } from "./r19-f47";

describe("R19F47Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F47Studio).toBe("function");
		expect(R19_F47_ENDPOINT).toBe("/api/v2/prod/f47-portfolio-microsites");
	});
});
