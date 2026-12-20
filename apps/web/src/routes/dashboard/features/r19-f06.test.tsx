import { describe, expect, it } from "vite-plus/test";
import { R19_F06_ENDPOINT, R19F06Studio } from "./r19-f06";

describe("R19F06Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F06Studio).toBe("function");
		expect(R19_F06_ENDPOINT).toBe("/api/v2/prod/f06-portfolio-analytics");
	});
});
