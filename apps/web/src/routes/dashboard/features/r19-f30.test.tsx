import { describe, expect, it } from "vite-plus/test";
import { R19_F30_ENDPOINT, R19F30Studio } from "./r19-f30";

describe("R19F30Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F30Studio).toBe("function");
		expect(R19_F30_ENDPOINT).toBe("/api/v2/prod/f30-neural-ocr-ingest");
	});
});
