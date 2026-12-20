import { describe, expect, it } from "vite-plus/test";
import { R19_F79_ENDPOINT, R19F79Studio } from "./r19-f79";

describe("R19F79Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F79Studio).toBe("function");
		expect(R19_F79_ENDPOINT).toBe("/api/v2/prod/f79-open-weight-models");
	});
});
