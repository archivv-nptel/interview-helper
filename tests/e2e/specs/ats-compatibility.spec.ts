import { createSampleResumeFromDashboard } from "../fixtures/resume";
import { expect, test } from "../fixtures/test";

test("compares parser fields and job skills entirely in the browser", async ({ page }) => {
	const posting = "Required: Terraform and Kubernetes. Preferred: HubSpot.";
	const uploads: string[] = [];
	page.on("request", (request) => {
		if (request.url().includes("/pdf-checks") || request.postData()?.includes("HubSpot"))
			uploads.push(request.method());
	});
	await page.goto("/ats-checker");
	await page.getByLabel(/Job posting/).fill(posting);
	await page.getByRole("link", { name: "Try a sample file" }).click();
	await page.getByRole("tab", { name: "Job match" }).click();
	await expect(page.getByRole("heading", { name: "Skills to review" })).toBeVisible();
	await expect(page.getByText("Terraform", { exact: true }).first()).toBeVisible();
	await expect(page.getByRole("columnheader", { name: "Workday" })).toBeVisible();
	await expect(page.getByRole("columnheader", { name: "Greenhouse" })).toBeVisible();
	await expect(page.getByRole("rowheader", { name: "Employment dates" })).toBeVisible();
	await page.setViewportSize({ width: 390, height: 844 });
	await page.getByRole("tab", { name: "What a parser reads" }).click();
	await expect(page.getByRole("heading", { name: "Parser simulator" })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	expect(uploads).toEqual([]);
});

test("opens the parser comparison from a completed editor PDF check", async ({ authPage: page }, testInfo) => {
	await createSampleResumeFromDashboard(page, testInfo);
	await page.getByRole("tab", { name: /^Check\b/ }).click();
	await page.getByRole("button", { name: "Check", exact: true }).click();
	const reopen = page.getByRole("button", { name: "Parser simulator" });
	await expect(reopen).toBeVisible({ timeout: 20_000 });
	await reopen.click();
	const report = page.getByRole("dialog", { name: "The exported PDF" });
	await expect(report.getByRole("heading", { name: "Parser simulator" })).toBeVisible();
	await expect(report.getByRole("rowheader", { name: "Employment dates" })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(report).toBeHidden();
	await expect(reopen).toBeVisible();
});
