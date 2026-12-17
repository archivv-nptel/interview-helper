import { runAtsCheck } from "./ats-check";
import { rest } from "@/api/client";

jest.mock("@/api/client", () => ({ rest: jest.fn() }));
jest.mock("expo-network", () => ({ getNetworkStateAsync: async () => ({ isConnected: true }) }));
jest.mock("expo-file-system", () => ({
	File: class {
		size = 10;
		open() {
			return { readBytesSync: () => new Uint8Array([37, 80, 68, 70]), close: () => undefined };
		}
	},
}));

test("the PDF goes to the server and the job posting is matched only on the device", async () => {
	const append = jest.spyOn(FormData.prototype, "append").mockImplementation(() => undefined);
	try {
		jest.mocked(rest).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ fullText: "Built with PostgreSQL", findings: [{ code: "INVISIBLE_TEXT" }], jd: null }),
		} as Response);
		const controller = new AbortController();
		const { report } = await runAtsCheck("file:///test.pdf", "test.pdf", "Required: SQL", controller.signal);
		expect(append.mock.calls.map(([key]) => key)).toEqual(["file"]);
		expect(rest).toHaveBeenCalledTimes(1);
		expect(report.jd?.skillGaps).toEqual([{ key: "sql", skill: "SQL", priority: "required", related: ["PostgreSQL"] }]);
		expect(report.jd?.documentHasHiddenText).toBe(true);
	} finally {
		append.mockRestore();
	}
});
