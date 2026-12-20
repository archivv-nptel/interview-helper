import { describe, expect, it } from "vite-plus/test";
import { R19_F17_ENDPOINT, R19F17Studio } from "./r19-f17";

describe("R19F17Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F17Studio).toBe("function");
		expect(R19_F17_ENDPOINT).toBe("/api/v2/prod/f17-storage-partitioning");
	});
});
