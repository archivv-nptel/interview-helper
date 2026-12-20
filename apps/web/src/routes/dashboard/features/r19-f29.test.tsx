import { describe, expect, it } from "vite-plus/test";
import { R19_F29_ENDPOINT, R19F29Studio } from "./r19-f29";

describe("R19F29Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F29Studio).toBe("function");
		expect(R19_F29_ENDPOINT).toBe("/api/v2/prod/f29-multilingual-voice");
	});
});
