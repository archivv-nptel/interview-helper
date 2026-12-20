import { describe, expect, it } from "vite-plus/test";
import { R19_F08_ENDPOINT, R19F08Studio } from "./r19-f08";

describe("R19F08Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F08Studio).toBe("function");
		expect(R19_F08_ENDPOINT).toBe("/api/v2/prod/f08-achievement-quantifier");
	});
});
