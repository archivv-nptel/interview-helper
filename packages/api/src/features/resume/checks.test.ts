import { expect, it, vi } from "vite-plus/test";
import { call } from "@orpc/server";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";

const getResume = vi.hoisted(() => vi.fn());
vi.mock("./service", () => ({ resumeService: { getById: getResume } }));
vi.mock("@reactive-resume/auth/config", () => ({
	auth: { api: { getSession: vi.fn().mockResolvedValue({ user: { id: "owner" } }) } },
	verifyOAuthToken: vi.fn(),
}));
vi.mock("@reactive-resume/db/client", () => ({
	db: { select: () => ({ from: () => ({ where: () => ({ limit: async () => [{ id: "owner", banned: false }] }) }) }) },
}));
const { matchResume } = await import("./checks");

it("scopes the saved resume to its owner and respects hidden terms in both job match lists", async () => {
	const data = structuredClone(defaultResumeData);
	data.summary.content = "<p>Maintained PostgreSQL databases.</p>";
	data.metadata.check = { ignored: [], hiddenTerms: ["kubernetes"] };
	getResume.mockResolvedValue({ data });
	const context = { locale: "en-US" as const, reqHeaders: new Headers(), resHeaders: new Headers() };
	const report = await call(matchResume, { id: "resume-1", jobDescription: "Required: SQL, K8s" }, { context });

	expect(getResume).toHaveBeenCalledWith({ userId: "owner", id: "resume-1" });
	expect(context.resHeaders.get("Cache-Control")).toBe("private, no-store");
	expect(report.skillGaps).toEqual([{ skill: "SQL", key: "sql", priority: "required", related: ["PostgreSQL"] }]);
	expect(report.missing.map((entry) => entry.term)).toContain("sql");
	expect(report.missing.map((entry) => entry.term)).not.toContain("kubernetes");
});
