import { describe, expect, it } from "vite-plus/test";
import { R19_F54_ENDPOINT, R19F54Studio } from "./r19-f54";

describe("R19F54Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F54Studio).toBe("function");
		expect(R19_F54_ENDPOINT).toBe("/api/v2/prod/f54-multilingual-cv");
	});
});
