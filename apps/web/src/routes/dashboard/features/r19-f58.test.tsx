import { describe, expect, it } from "vite-plus/test";
import { R19_F58_ENDPOINT, R19F58Studio } from "./r19-f58";

describe("R19F58Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F58Studio).toBe("function");
		expect(R19_F58_ENDPOINT).toBe("/api/v2/prod/f58-verified-talent-pool");
	});
});
