import { describe, expect, it } from "vite-plus/test";
import { R19_F36_ENDPOINT, R19F36Studio } from "./r19-f36";

describe("R19F36Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F36Studio).toBe("function");
		expect(R19_F36_ENDPOINT).toBe("/api/v2/prod/f36-multi-region-geo");
	});
});
