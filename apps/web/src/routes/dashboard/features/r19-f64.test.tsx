import { describe, expect, it } from "vite-plus/test";
import { R19_F64_ENDPOINT, R19F64Studio } from "./r19-f64";

describe("R19F64Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F64Studio).toBe("function");
		expect(R19_F64_ENDPOINT).toBe("/api/v2/prod/f64-agency-dossiers");
	});
});
