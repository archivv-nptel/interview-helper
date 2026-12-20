import { describe, expect, it } from "vite-plus/test";
import { R19_F50_ENDPOINT, R19F50Studio } from "./r19-f50";

describe("R19F50Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F50Studio).toBe("function");
		expect(R19_F50_ENDPOINT).toBe("/api/v2/prod/f50-legacy-resume-import");
	});
});
