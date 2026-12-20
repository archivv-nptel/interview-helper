import { describe, expect, it } from "vite-plus/test";
import { R19_F20_ENDPOINT, R19F20Studio } from "./r19-f20";

describe("R19F20Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F20Studio).toBe("function");
		expect(R19_F20_ENDPOINT).toBe("/api/v2/prod/f20-billing-metering");
	});
});
