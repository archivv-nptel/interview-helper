import { describe, expect, it } from "vite-plus/test";
import { R19_F32_ENDPOINT, R19F32Studio } from "./r19-f32";

describe("R19F32Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F32Studio).toBe("function");
		expect(R19_F32_ENDPOINT).toBe("/api/v2/prod/f32-plugin-runtime");
	});
});
