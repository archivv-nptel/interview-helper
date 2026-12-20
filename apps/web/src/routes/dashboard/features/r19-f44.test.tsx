import { describe, expect, it } from "vite-plus/test";
import { R19_F44_ENDPOINT, R19F44Studio } from "./r19-f44";

describe("R19F44Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F44Studio).toBe("function");
		expect(R19_F44_ENDPOINT).toBe("/api/v2/prod/f44-jd-branching");
	});
});
