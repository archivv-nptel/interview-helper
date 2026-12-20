import { describe, expect, it } from "vite-plus/test";
import { R19_F14_ENDPOINT, R19F14Studio } from "./r19-f14";

describe("R19F14Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F14Studio).toBe("function");
		expect(R19_F14_ENDPOINT).toBe("/api/v2/prod/f14-hybrid-search");
	});
});
