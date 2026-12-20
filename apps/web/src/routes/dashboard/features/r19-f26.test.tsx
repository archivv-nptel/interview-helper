import { describe, expect, it } from "vite-plus/test";
import { R19_F26_ENDPOINT, R19F26Studio } from "./r19-f26";

describe("R19F26Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F26Studio).toBe("function");
		expect(R19_F26_ENDPOINT).toBe("/api/v2/prod/f26-branded-email-edge");
	});
});
