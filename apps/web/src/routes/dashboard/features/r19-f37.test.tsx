import { describe, expect, it } from "vite-plus/test";
import { R19_F37_ENDPOINT, R19F37Studio } from "./r19-f37";

describe("R19F37Studio", () => {
	it("exports interactive CRUD studio component and authenticated endpoint", () => {
		expect(typeof R19F37Studio).toBe("function");
		expect(R19_F37_ENDPOINT).toBe("/api/v2/prod/f37-federated-sharing");
	});
});
