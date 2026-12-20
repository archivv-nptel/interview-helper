import { describe, expect, it } from "vite-plus/test";
import { R19_F68_ENDPOINT, R19F68Studio } from "./r19-f68";

describe("R19F68Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F68Studio).toBe("function");
		expect(R19_F68_ENDPOINT).toBe("/api/v2/prod/f68-portfolio-heatmap");
	});
});
