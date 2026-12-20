import { describe, expect, it } from "vite-plus/test";
import { R19_F51_ENDPOINT, R19F51Studio } from "./r19-f51";

describe("R19F51Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F51Studio).toBe("function");
		expect(R19_F51_ENDPOINT).toBe("/api/v2/prod/f51-extension-autofill");
	});
});
