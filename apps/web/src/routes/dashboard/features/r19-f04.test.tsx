import { describe, expect, it } from "vite-plus/test";
import { R19_F04_ENDPOINT, R19F04Studio } from "./r19-f04";

describe("R19F04Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F04Studio).toBe("function");
		expect(R19_F04_ENDPOINT).toBe("/api/v2/prod/f04-gotenberg-pdf");
	});
});
