import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("@reactive-resume/db/client", () => ({ db: {} }));
vi.mock("@reactive-resume/db/schema", () => ({}));

const url = "https://api.github.com/repos/archivv-nptel/interview-helper";

describe("GitHub statistics", () => {
	beforeEach(() => {
		vi.resetModules();
		vi.stubEnv("DISABLE_GITHUB_STATS", "false");
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it.each([404, 429])("falls back to zero when GitHub returns %s", async (status) => {
		const fetch = vi.fn(async () => new Response(null, { status }));
		vi.stubGlobal("fetch", fetch);
		const { statisticsService } = await import("./service");
		await expect(statisticsService.getStarCount()).resolves.toBe(0);
		expect(fetch).toHaveBeenCalledWith(url, expect.any(Object));
	});

	it("serves the last fetched count during a network outage", async () => {
		const now = vi.spyOn(Date, "now").mockReturnValue(0);
		const fetch = vi.fn().mockResolvedValueOnce(Response.json({ stargazers_count: 42 }));
		fetch.mockRejectedValue(new Error("Network unavailable"));
		vi.stubGlobal("fetch", fetch);
		const { statisticsService } = await import("./service");
		await expect(statisticsService.getStarCount()).resolves.toBe(42);
		now.mockReturnValue(6 * 60 * 60 * 1000);
		await expect(statisticsService.getStarCount()).resolves.toBe(42);
	});

	it("makes no network call in offline mode", async () => {
		vi.stubEnv("DISABLE_GITHUB_STATS", "true");
		const fetch = vi.fn();
		vi.stubGlobal("fetch", fetch);
		const { statisticsService } = await import("./service");
		await expect(statisticsService.getStarCount()).resolves.toBe(0);
		expect(fetch).not.toHaveBeenCalled();
	});
});
