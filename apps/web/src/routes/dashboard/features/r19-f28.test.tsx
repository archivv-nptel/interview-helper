import { describe, expect, it } from "vite-plus/test";
import { R19_F28_ENDPOINT, R19F28Studio } from "./r19-f28";

describe("R19F28Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F28Studio).toBe("function");
		expect(R19_F28_ENDPOINT).toBe("/api/v2/prod/f28-lightrag-context");
	});
});
