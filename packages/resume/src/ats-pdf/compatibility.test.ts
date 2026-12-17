import { describe, expect, it } from "vite-plus/test";
import { analyzePdfResume, matchJobDescription, parserFields } from "./index";
import { healthyResume, makeRawExtraction, scannedResume, twoColumnResume } from "./test-fixtures";

describe("parser field regression profiles", () => {
	it("recovers all seven fields from a conventional single-column resume without repeating contact information", () => {
		const report = analyzePdfResume(healthyResume());
		const found = Object.fromEntries(parserFields.map((field) => [field, "found"]));
		expect(report.simulation).toEqual({ workday: found, greenhouse: found, partial: false, columns: false });
		expect(JSON.stringify(report.simulation)).not.toContain("@");
	});
	it("distinguishes a structured section from a role inferred alongside a date, and late contact details", () => {
		const { simulation } = analyzePdfResume(
			makeRawExtraction({
				lines: [
					{ text: "Sample Applicant", size: 18 },
					"Product Designer | Example Studio",
					"Jan 2020 - Mar 2023",
					"EDUCATION",
					"Bachelor of Design",
					"2015 - 2019",
					"sample@example.org",
				],
			}),
		);
		expect(simulation?.workday).toMatchObject({ experience: "missing", dates: "missing", email: "review" });
		expect(simulation?.greenhouse).toMatchObject({ experience: "review", dates: "found", email: "found" });
	});
	it("does not mistake education dates or an empty header for work history", () => {
		const raw = makeRawExtraction({ lines: ["EXPERIENCE", "EDUCATION", "Example College | Design", "2018 - 2020"] });
		const { simulation } = analyzePdfResume(raw);
		for (const profile of [simulation?.workday, simulation?.greenhouse])
			expect(profile).toMatchObject({ experience: "missing", education: "found", dates: "missing" });
	});
	it("marks uncertain dates, columns and incomplete reads explicitly", () => {
		const raw = makeRawExtraction({ lines: ["EXPERIENCE", "Designer at Example Studio", "Jan 2024 - Mar 2021"] });
		expect(analyzePdfResume(raw).simulation?.workday.dates).toBe("review");
		expect(analyzePdfResume(twoColumnResume()).simulation?.columns).toBe(true);
		expect(analyzePdfResume({ ...healthyResume(), truncated: true }).simulation?.partial).toBe(true);
		expect(analyzePdfResume(scannedResume()).simulation).toMatchObject({ partial: true, workday: { name: "missing" } });
	});
});

describe("skill gaps", () => {
	it("ranks mandatory gaps first, distinguishes evidence from matches, and deduplicates aliases", () => {
		const report = matchJobDescription({
			jobDescription: "Preferred: AWS, Kubernetes\nRequired: SQL, K8s, Python, Terraform, SQL\nNice to have: CI/CD",
			resumeText: "We shipped with Postgres, Django, GitHub Actions and Kubernetes.",
		});
		expect(report.skillGaps?.map(({ skill, priority, related }) => [skill, priority, related])).toEqual([
			["Terraform", "required", []],
			["SQL", "required", ["PostgreSQL"]],
			["Python", "required", ["Django"]],
			["AWS", "preferred", []],
			["CI/CD", "preferred", ["GitHub Actions"]],
		]);
		expect(report.matchedTerms).toContain("kubernetes");
		expect(report.matchedTerms).not.toContain("sql");
	});
	it("keeps lists together and distinguishes priorities within a sentence", () => {
		const report = matchJobDescription({
			jobDescription: "Python, SQL required, Kubernetes preferred, Excel not required.",
			resumeText: "",
		});
		expect(report.skillGaps?.map(({ skill, priority }) => [skill, priority])).toEqual([
			["Python", "required"],
			["SQL", "required"],
			["Kubernetes", "preferred"],
		]);
	});
	it("does not reverse relationships, count substring matches or recommend excluded skills", () => {
		const report = matchJobDescription({
			jobDescription: "Must have: PostgreSQL and Java.\nPython is not required.\nBenefits\nFree Excel lessons",
			resumeText: "SQL and JavaScript",
		});
		expect(report.skillGaps?.map((gap) => [gap.skill, gap.related])).toEqual([
			["PostgreSQL", []],
			["Java", []],
		]);
	});
	it("never derives skill labels from arbitrary names, contact values or URLs", () => {
		const match = matchJobDescription({
			jobDescription:
				"Contact: Taylor Example\nEmail: python@example.org\nhttps://example.test/terraform\nRequired: SQL\n+1 555 000 0000",
			resumeText: "sql@example.org",
		});
		expect(match.skillGaps).toEqual([{ skill: "SQL", key: "sql", priority: "required", related: [] }]);
		expect(JSON.stringify(match)).not.toMatch(/taylor|python|terraform|555|example/i);
	});
	it("honors the known employer and does not infer experience from contact details", () => {
		const report = matchJobDescription({
			company: "Salesforce",
			jobDescription: "Salesforce requires SQL.",
			resumeText: "sql@example.org",
		});
		expect(report.skillGaps?.map((gap) => gap.skill)).toEqual(["SQL"]);
		expect(report.matchedTerms).not.toContain("sql");
	});
	it("keeps the simulation and readability score independent of the posting", () => {
		const raw = healthyResume();
		const { jd, ...withPosting } = analyzePdfResume(raw, { jobDescription: "Required: Python" });
		expect(jd?.skillGaps?.length).toBe(1);
		expect({ ...withPosting, jd: null }).toEqual(analyzePdfResume(raw));
	});
});
