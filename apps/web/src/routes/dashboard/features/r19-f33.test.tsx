import { describe, expect, it } from "vite-plus/test";
import { R19_F33_ENDPOINT, R19F33Studio } from "./r19-f33";

describe("R19F33Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F33Studio).toBe("function");
		expect(R19_F33_ENDPOINT).toBe("/api/v2/prod/f33-i18n-rtl-pack");
	});
});
