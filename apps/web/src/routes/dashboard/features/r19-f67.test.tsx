import { describe, expect, it } from "vite-plus/test";
import { R19_F67_ENDPOINT, R19F67Studio } from "./r19-f67";

describe("R19F67Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F67Studio).toBe("function");
		expect(R19_F67_ENDPOINT).toBe("/api/v2/prod/f67-e2ee-career-vault");
	});
});
