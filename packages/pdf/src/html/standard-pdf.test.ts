import { afterEach, expect, it, vi } from "vite-plus/test";
import { PDFDocument, PDFName } from "pdf-lib";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import { renderStandardPdf } from "./standard-pdf";

vi.mock("../forme/fonts", () => ({
	loadFonts: async () => ({
		fonts: [{ family: "Example", weight: 400, src: new Uint8Array([1]) }],
		missing: [],
	}),
}));
vi.mock("woff2-encoder", () => ({ compress: async () => new Uint8Array([119, 79, 70, 50]) }));

const gateway = "https://renderer.example.org";
const data = structuredClone(defaultResumeData);
data.basics.name = "Test <script>unsafe</script>";
data.metadata.notes = "private-notes";
data.metadata.page.format = "letter";
const options = { data, gateway, filename: "Example.pdf" };
const subset = (bytes: Uint8Array) => bytes;

afterEach(() => vi.unstubAllGlobals());

async function pdfResponse(format: "pdfa" | "pdfua" | "pdf") {
	const pdf = await PDFDocument.create();
	pdf.addPage();
	if (format !== "pdf") {
		const profile =
			format === "pdfa"
				? "<pdfaid:part>2</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance>"
				: "<pdfuaid:part>1</pdfuaid:part><dc:title>Example</dc:title>";
		pdf.catalog.set(PDFName.of("Metadata"), pdf.context.register(pdf.context.stream(profile)));
	}
	if (format === "pdfua") pdf.catalog.set(PDFName.of("StructTreeRoot"), pdf.context.obj({}));
	return new Response((await pdf.save()) as Uint8Array<ArrayBuffer>, {
		headers: { "Content-Type": "application/pdf" },
	});
}

it.each(["pdfa", "pdfua"] as const)("sends only a self-contained printable document for %s", async (format) => {
	const send = vi.fn(async (_url: string, _options: RequestInit) => pdfResponse(format));
	vi.stubGlobal("fetch", send);
	const file = await renderStandardPdf({ ...options, format }, subset);
	expect(file).toMatchObject({ name: "Example.pdf", type: "application/pdf" });
	expect(send).toHaveBeenCalledExactlyOnceWith(
		`${gateway}/forms/chromium/convert/html`,
		expect.objectContaining({
			method: "POST",
			redirect: "error",
			signal: expect.any(AbortSignal),
		}),
	);
	const form = send.mock.calls[0]?.[1].body as FormData;
	expect(form.get("pdfa")).toBe(format === "pdfa" ? "PDF/A-2b" : null);
	expect(form.get("pdfua")).toBe(format === "pdfua" ? "true" : null);
	if (format === "pdfua") expect(form.get("metadata")).toContain("XMP-dc:Title");
	const index = form.get("files") as File;
	expect(index.name).toBe("index.html");
	const html = await index.text();
	expect(html).toContain("default-src 'none'");
	expect(html).toContain("@page{size:letter");
	expect(html).toContain("data:font/woff2;base64,");
	expect(html).toContain("unsafe");
	expect(html).not.toMatch(/private-notes|<script>|fonts\.gstatic\.com/);
	expect(html.includes("border-color:transparent!important")).toBe(format === "pdfua");
});

it("never presents an ordinary PDF, another profile or a renderer error as a successful export", async () => {
	for (const response of [
		await pdfResponse("pdf"),
		await pdfResponse("pdfa"),
		new Response("bad gateway", { status: 502 }),
		new Response("truncated", { headers: { "Content-Type": "application/pdf" } }),
	]) {
		vi.stubGlobal("fetch", async () => response);
		await expect(renderStandardPdf({ ...options, format: "pdfua" }, subset)).rejects.toThrow();
	}
});
