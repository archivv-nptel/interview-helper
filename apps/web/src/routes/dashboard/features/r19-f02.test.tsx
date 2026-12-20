import { describe, expect, it } from "vite-plus/test";
import { R19_F02_ENDPOINT, R19F02Studio } from "./r19-f02";

describe("R19F02Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F02Studio).toBe("function");
		expect(R19_F02_ENDPOINT).toBe("/api/v2/prod/f02-ats-templates");
	});
});
