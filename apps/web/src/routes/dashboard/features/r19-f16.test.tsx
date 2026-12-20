import { describe, expect, it } from "vite-plus/test";
import { R19_F16_ENDPOINT, R19F16Studio } from "./r19-f16";

describe("R19F16Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F16Studio).toBe("function");
		expect(R19_F16_ENDPOINT).toBe("/api/v2/prod/f16-sdk-gateway");
	});
});
