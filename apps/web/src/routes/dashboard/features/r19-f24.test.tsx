import { describe, expect, it } from "vite-plus/test";
import { R19_F24_ENDPOINT, R19F24Studio } from "./r19-f24";

describe("R19F24Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F24Studio).toBe("function");
		expect(R19_F24_ENDPOINT).toBe("/api/v2/prod/f24-branded-pdf");
	});
});
