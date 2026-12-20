import { describe, expect, it } from "vite-plus/test";
import { R19_F46_ENDPOINT, R19F46Studio } from "./r19-f46";

describe("R19F46Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F46Studio).toBe("function");
		expect(R19_F46_ENDPOINT).toBe("/api/v2/prod/f46-openbadges-vc-vault");
	});
});
