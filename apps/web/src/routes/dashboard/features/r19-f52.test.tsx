import { describe, expect, it } from "vite-plus/test";
import { R19_F52_ENDPOINT, R19F52Studio } from "./r19-f52";

describe("R19F52Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F52Studio).toBe("function");
		expect(R19_F52_ENDPOINT).toBe("/api/v2/prod/f52-mentor-crdt-review");
	});
});
