import { describe, expect, it } from "vite-plus/test";
import { R19_F60_ENDPOINT, R19F60Studio } from "./r19-f60";

describe("R19F60Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F60Studio).toBe("function");
		expect(R19_F60_ENDPOINT).toBe("/api/v2/prod/f60-r06-r04-handoff");
	});
});
