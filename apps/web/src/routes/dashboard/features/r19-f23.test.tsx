import { describe, expect, it } from "vite-plus/test";
import { R19_F23_ENDPOINT, R19F23Studio } from "./r19-f23";

describe("R19F23Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F23Studio).toBe("function");
		expect(R19_F23_ENDPOINT).toBe("/api/v2/prod/f23-embedded-bi");
	});
});
