import { describe, expect, it } from "vite-plus/test";
import { R19_F38_ENDPOINT, R19F38Studio } from "./r19-f38";

describe("R19F38Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F38Studio).toBe("function");
		expect(R19_F38_ENDPOINT).toBe("/api/v2/prod/f38-standalone-web");
	});
});
