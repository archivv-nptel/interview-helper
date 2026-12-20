import { describe, expect, it } from "vite-plus/test";
import { R19_F01_ENDPOINT, R19F01Studio } from "./r19-f01";

describe("R19F01Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F01Studio).toBe("function");
		expect(R19_F01_ENDPOINT).toBe("/api/v2/prod/f01-canonical-resume");
	});
});
