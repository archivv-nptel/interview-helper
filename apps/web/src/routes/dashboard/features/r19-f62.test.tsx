import { describe, expect, it } from "vite-plus/test";
import { R19_F62_ENDPOINT, R19F62Studio } from "./r19-f62";

describe("R19F62Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F62Studio).toBe("function");
		expect(R19_F62_ENDPOINT).toBe("/api/v2/prod/f62-signed-pdf-cv");
	});
});
