import { describe, expect, it } from "vite-plus/test";
import { R19_F13_ENDPOINT, R19F13Studio } from "./r19-f13";

describe("R19F13Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F13Studio).toBe("function");
		expect(R19_F13_ENDPOINT).toBe("/api/v2/prod/f13-cloudevents-workflow");
	});
});
