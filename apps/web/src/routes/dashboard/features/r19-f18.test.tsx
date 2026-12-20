import { describe, expect, it } from "vite-plus/test";
import { R19_F18_ENDPOINT, R19F18Studio } from "./r19-f18";

describe("R19F18Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F18Studio).toBe("function");
		expect(R19_F18_ENDPOINT).toBe("/api/v2/prod/f18-e2ee-vault");
	});
});
