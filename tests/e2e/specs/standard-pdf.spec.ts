import { execFileSync } from "node:child_process";
import { createSampleResumeFromDashboard, openDownloadDialog } from "../fixtures/resume";
import { expect, test } from "../fixtures/test";

for (const profile of ["PDF/A-2b", "PDF/UA"]) {
	test(`exports a sample resume as ${profile} through R01`, async ({ authPage: page }, testInfo) => {
		test.skip(!process.env.R01_GOTENBERG_URL, "Requires a private Gotenberg test service");
		test.setTimeout(90_000);
		await createSampleResumeFromDashboard(page, testInfo);
		const menu = await openDownloadDialog(page);
		const download = page.waitForEvent("download");
		await menu.getByRole("button", { name: new RegExp(`^${profile}`) }).click();
		const file = await download;
		expect(file.suggestedFilename()).toMatch(/\.pdf$/);
		const path = await file.path();
		const xmp = execFileSync("pdfinfo", ["-meta", path], { encoding: "utf8" });
		if (profile === "PDF/A-2b") {
			expect(xmp).toContain("<pdfaid:part>2</pdfaid:part>");
			expect(xmp).toContain("<pdfaid:conformance>B</pdfaid:conformance>");
		} else {
			expect(xmp).toMatch(/<pdfuaid:part>[12]<\/pdfuaid:part>/);
			expect(xmp).toContain("<dc:title>");
		}
		expect(execFileSync("pdftotext", [path, "-"], { encoding: "utf8" })).toMatch(/experience/i);
	});
}
