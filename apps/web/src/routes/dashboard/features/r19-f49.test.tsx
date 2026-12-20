import { describe, expect, it } from "vite-plus/test";
import { R19_F49_ENDPOINT, R19F49Studio } from "./r19-f49";

describe("R19F49Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F49Studio).toBe("function");
		expect(R19_F49_ENDPOINT).toBe("/api/v2/prod/f49-cohort-audit-bi");
	});
});
