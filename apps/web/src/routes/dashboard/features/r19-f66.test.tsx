import { describe, expect, it } from "vite-plus/test";
import { R19_F66_ENDPOINT, R19F66Studio } from "./r19-f66";

describe("R19F66Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F66Studio).toBe("function");
		expect(R19_F66_ENDPOINT).toBe("/api/v2/prod/f66-voice-to-resume");
	});
});
