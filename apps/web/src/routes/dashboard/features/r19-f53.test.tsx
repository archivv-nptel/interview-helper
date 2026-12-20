import { describe, expect, it } from "vite-plus/test";
import { R19_F53_ENDPOINT, R19F53Studio } from "./r19-f53";

describe("R19F53Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F53Studio).toBe("function");
		expect(R19_F53_ENDPOINT).toBe("/api/v2/prod/f53-ats-cover-letter");
	});
});
