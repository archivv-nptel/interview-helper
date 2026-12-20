import { describe, expect, it } from "vite-plus/test";
import { R19_F61_ENDPOINT, R19F61Studio } from "./r19-f61";

describe("R19F61Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F61Studio).toBe("function");
		expect(R19_F61_ENDPOINT).toBe("/api/v2/prod/f61-academic-biosketch");
	});
});
