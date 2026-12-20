import { describe, expect, it } from "vite-plus/test";
import { R19_F80_ENDPOINT, R19F80Studio } from "./r19-f80";

describe("R19F80Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F80Studio).toBe("function");
		expect(R19_F80_ENDPOINT).toBe("/api/v2/prod/f80-autonomous-nl-exec");
	});
});
