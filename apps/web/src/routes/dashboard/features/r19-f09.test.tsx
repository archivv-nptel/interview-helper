import { describe, expect, it } from "vite-plus/test";
import { R19_F09_ENDPOINT, R19F09Studio } from "./r19-f09";

describe("R19F09Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F09Studio).toBe("function");
		expect(R19_F09_ENDPOINT).toBe("/api/v2/prod/f09-rebac-tenant-isolation");
	});
});
