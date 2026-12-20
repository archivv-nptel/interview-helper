import { describe, expect, it } from "vite-plus/test";
import { R19_F27_ENDPOINT, R19F27Studio } from "./r19-f27";

describe("R19F27Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F27Studio).toBe("function");
		expect(R19_F27_ENDPOINT).toBe("/api/v2/prod/f27-sso-scim-audit");
	});
});
