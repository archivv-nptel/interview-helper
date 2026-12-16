import type { FontSubsetter } from "../forme/font-subset";
import type { CreateResumePdfFileOptions } from "../server";
import type { StandardPdfFormat } from "@reactive-resume/resume/export-sections";
import { parse } from "node-html-parser";
import { PDFDocument, PDFName, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { compress } from "woff2-encoder";
import { parseResumeData } from "@reactive-resume/schema/resume/data";
import { isRTL } from "@reactive-resume/utils/locale";
import { escapeHtml } from "@reactive-resume/utils/string";
import { ResumeDocument } from "../document";
import { loadFonts } from "../forme/fonts";
import { loadRequestedIcons } from "../forme/icons";
import { imageSources, loadImages, toBase64 } from "../forme/images";
import { readServerImage } from "../forme/images.node.ts";
import { renderHostTree } from "../forme/reconciler";
import { assertPdfFonts, resumeFontRequests } from "../forme/render";
import { toHtml } from "./to-html";

export type StandardPdfOptions = CreateResumePdfFileOptions & {
	format: StandardPdfFormat;
	gateway: string;
	signal?: AbortSignal | undefined;
};

/** Keep explicit page breaks, locale, template and semantic headings. R01 needs no outbound network access. */
async function printDocument(input: StandardPdfOptions, subset: FontSubsetter, title: string) {
	const data = parseResumeData(input.data);
	const element = <ResumeDocument data={data} template={data.metadata.template} renderOptions={input.renderOptions} />;
	let tree = renderHostTree(element);
	if (await loadRequestedIcons()) tree = renderHostTree(element);
	const [{ fonts, missing }, { images }] = await Promise.all([
		loadFonts(resumeFontRequests(data), process.env.WEB_FONT_BASE_URL, process.env.FONT_MIRROR_URL),
		loadImages(input.format === "pdfua" ? [] : imageSources(tree), (source) =>
			readServerImage(source, input.uploadOrigin),
		),
	]);
	assertPdfFonts({ missingFonts: missing }, process.env.FONT_MIRROR_URL);
	const { html, css } = toHtml(tree, { imageUrl: (source) => images.get(source)?.src });
	const text = parse(html).textContent;
	const glyphs = [...new Set(text + text.toUpperCase() + text.toLowerCase() + " 0123456789…-")].join("");
	const faces: string[] = [];
	for (const font of fonts) {
		const family = font.family.replace(/["\\<>{};]/g, "");
		const bytes = await compress(subset(font.src as Uint8Array, glyphs));
		faces.push(
			`@font-face{font-family:"${family}";font-weight:${font.weight};font-style:${font.italic ? "italic" : "normal"};src:url(data:font/woff2;base64,${toBase64(bytes)}) format("woff2")}`,
		);
	}
	const { locale, format } = data.metadata.page;
	// LibreOffice treats decorative rules, icons, backgrounds and photos as unlabeled figures.
	const accessible =
		input.format === "pdfua"
			? `
.rr svg,.rr img,.rr [data-fixed]{display:none!important}
.rr,.rr *{background:transparent!important;border-color:transparent!important;color:#111!important;text-decoration:none!important}
.rr a{color:#003a86!important}
.rr [data-split],.rr [data-fold]{flex-direction:column!important}
.rr [data-split]>*,.rr [data-region]{width:100%!important;max-width:none!important;flex:0 1 auto!important}
`
			: "";
	return `<!doctype html><html lang="${escapeHtml(locale)}" dir="${isRTL(locale) ? "rtl" : "ltr"}"><head>
<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
<title>${escapeHtml(title)}</title><style>${faces.join("\n")}${css}
@page{size:${format === "letter" ? "letter" : "A4"};margin:0}
body{margin:0;print-color-adjust:exact}
.rr .rr-page{min-height:0;overflow:visible}
.rr .rr-page + .rr-page{break-before:page}
.rr h1,.rr h2{break-after:avoid}
${accessible}</style></head><body class="rr">${html.replaceAll('loading="lazy"', 'loading="eager"')}</body></html>`;
}

const maxBytes = 32 * 1024 * 1024;

/** Reject proxy error pages, empty files and silently downgraded ordinary PDFs. Full conformance needs a validator. */
async function readPdf(response: Response, format: StandardPdfFormat) {
	if (
		!response.ok ||
		!response.body ||
		response.headers.get("content-type")?.split(";")[0] !== "application/pdf" ||
		Number(response.headers.get("content-length")) > maxBytes
	) {
		await response.body?.cancel();
		throw new Error("Unexpected R01 response");
	}
	const chunks: Uint8Array[] = [];
	let size = 0;
	for await (const chunk of response.body) {
		size += chunk.length;
		if (size > maxBytes) throw new Error("R01 file too large");
		chunks.push(chunk);
	}
	const bytes = Buffer.concat(chunks);
	if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error("Invalid PDF");
	const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
	const stream = pdf.catalog.lookup(PDFName.of("Metadata"));
	if (!(stream instanceof PDFRawStream)) throw new Error("Missing PDF metadata");
	const xmp = new TextDecoder().decode(decodePDFRawStream(stream).decode());
	const identified =
		format === "pdfa"
			? /<pdfaid:part>2<\/pdfaid:part>/.test(xmp) && /<pdfaid:conformance>B<\/pdfaid:conformance>/.test(xmp)
			: /<pdfuaid:part>[12]<\/pdfuaid:part>/.test(xmp) &&
				xmp.includes("<dc:title>") &&
				pdf.catalog.has(PDFName.of("StructTreeRoot"));
	if (!identified || pdf.getPageCount() === 0) throw new Error("R01 omitted the requested PDF profile");
	return bytes;
}

export async function renderStandardPdf(input: StandardPdfOptions, subset: FontSubsetter) {
	const title = input.filename.replace(/\.pdf$/i, "");
	const form = new FormData();
	form.set("files", new Blob([await printDocument(input, subset, title)], { type: "text/html" }), "index.html");
	if (input.format === "pdfa") form.set("pdfa", "PDF/A-2b");
	else {
		form.set("pdfua", "true");
		// LibreOffice's UA conversion omits Dublin Core title unless explicitly requested.
		form.set("metadata", JSON.stringify({ Title: title, "XMP-dc:Title": title }));
	}
	form.set("generateTaggedPdf", "true");
	form.set("preferCssPageSize", "true");
	form.set("printBackground", "true");
	const timeout = AbortSignal.timeout(15_000);
	const response = await fetch(`${input.gateway}/forms/chromium/convert/html`, {
		method: "POST",
		body: form,
		headers: { "Cache-Control": "no-store" },
		redirect: "error",
		signal: input.signal ? AbortSignal.any([input.signal, timeout]) : timeout,
	});
	return new File([await readPdf(response, input.format)], input.filename, { type: "application/pdf" });
}
