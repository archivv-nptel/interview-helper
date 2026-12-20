import { describe, expect, it } from "vite-plus/test";
import { R19_F40_ENDPOINT, R19F40Studio } from "./r19-f40";

describe("R19F40Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F40Studio).toBe("function");
		expect(R19_F40_ENDPOINT).toBe("/api/v2/prod/f40-platform-integration");
	});
});
