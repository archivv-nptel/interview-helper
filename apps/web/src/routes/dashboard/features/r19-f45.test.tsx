import { describe, expect, it } from "vite-plus/test";
import { R19_F45_ENDPOINT, R19F45Studio } from "./r19-f45";

describe("R19F45Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F45Studio).toBe("function");
		expect(R19_F45_ENDPOINT).toBe("/api/v2/prod/f45-fact-locked-coach");
	});
});
