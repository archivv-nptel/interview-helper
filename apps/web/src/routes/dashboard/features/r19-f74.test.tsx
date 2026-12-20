import { describe, expect, it } from "vite-plus/test";
import { R19_F74_ENDPOINT, R19F74Studio } from "./r19-f74";

describe("R19F74Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F74Studio).toBe("function");
		expect(R19_F74_ENDPOINT).toBe("/api/v2/prod/f74-video-pitch-embeds");
	});
});
