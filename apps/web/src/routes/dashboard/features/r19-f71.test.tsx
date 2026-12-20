import { describe, expect, it } from "vite-plus/test";
import { R19_F71_ENDPOINT, R19F71Studio } from "./r19-f71";

describe("R19F71Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F71Studio).toBe("function");
		expect(R19_F71_ENDPOINT).toBe("/api/v2/prod/f71-alumni-mentorship");
	});
});
