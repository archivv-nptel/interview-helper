import { describe, expect, it } from "vite-plus/test";
import { R19_F43_ENDPOINT, R19F43Studio } from "./r19-f43";

describe("R19F43Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F43Studio).toBe("function");
		expect(R19_F43_ENDPOINT).toBe("/api/v2/prod/f43-ats-simulator");
	});
});
