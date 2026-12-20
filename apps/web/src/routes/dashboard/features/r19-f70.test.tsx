import { describe, expect, it } from "vite-plus/test";
import { R19_F70_ENDPOINT, R19F70Studio } from "./r19-f70";

describe("R19F70Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F70Studio).toBe("function");
		expect(R19_F70_ENDPOINT).toBe("/api/v2/prod/f70-health-cred-wallet");
	});
});
