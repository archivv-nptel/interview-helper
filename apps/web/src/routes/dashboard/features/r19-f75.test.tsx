import { describe, expect, it } from "vite-plus/test";
import { R19_F75_ENDPOINT, R19F75Studio } from "./r19-f75";

describe("R19F75Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F75Studio).toBe("function");
		expect(R19_F75_ENDPOINT).toBe("/api/v2/prod/f75-sovereign-edu-bundle");
	});
});
