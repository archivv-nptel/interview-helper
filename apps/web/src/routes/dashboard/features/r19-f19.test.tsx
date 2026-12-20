import { describe, expect, it } from "vite-plus/test";
import { R19_F19_ENDPOINT, R19F19Studio } from "./r19-f19";

describe("R19F19Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F19Studio).toBe("function");
		expect(R19_F19_ENDPOINT).toBe("/api/v2/prod/f19-onboarding-templates");
	});
});
