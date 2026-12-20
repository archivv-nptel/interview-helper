import { describe, expect, it } from "vite-plus/test";
import { R19_F76_ENDPOINT, R19F76Studio } from "./r19-f76";

describe("R19F76Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F76Studio).toBe("function");
		expect(R19_F76_ENDPOINT).toBe("/api/v2/prod/f76-micro-project-badges");
	});
});
