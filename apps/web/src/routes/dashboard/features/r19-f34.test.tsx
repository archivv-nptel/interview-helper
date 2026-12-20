import { describe, expect, it } from "vite-plus/test";
import { R19_F34_ENDPOINT, R19F34Studio } from "./r19-f34";

describe("R19F34Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F34Studio).toBe("function");
		expect(R19_F34_ENDPOINT).toBe("/api/v2/prod/f34-offline-pwa-sync");
	});
});
