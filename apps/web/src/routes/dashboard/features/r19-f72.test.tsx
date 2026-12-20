import { describe, expect, it } from "vite-plus/test";
import { R19_F72_ENDPOINT, R19F72Studio } from "./r19-f72";

describe("R19F72Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F72Studio).toBe("function");
		expect(R19_F72_ENDPOINT).toBe("/api/v2/prod/f72-outplacement-pack");
	});
});
