import { describe, expect, it } from "vite-plus/test";
import { R19_F22_ENDPOINT, R19F22Studio } from "./r19-f22";

describe("R19F22Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F22Studio).toBe("function");
		expect(R19_F22_ENDPOINT).toBe("/api/v2/prod/f22-crdt-collab");
	});
});
