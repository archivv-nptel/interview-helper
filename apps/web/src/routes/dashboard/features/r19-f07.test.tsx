import { describe, expect, it } from "vite-plus/test";
import { R19_F07_ENDPOINT, R19F07Studio } from "./r19-f07";

describe("R19F07Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F07Studio).toBe("function");
		expect(R19_F07_ENDPOINT).toBe("/api/v2/prod/f07-linkedin-pdf-importer");
	});
});
