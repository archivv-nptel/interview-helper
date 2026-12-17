import type { ExtractedDocument, RawExtraction, ResumeSemantics } from "./types";
import { isRoleLike } from "./analyze/semantics";

export const parserFields = ["name", "email", "phone", "experience", "dates", "education", "skills"] as const;
export type ParserField = (typeof parserFields)[number];
export type ParserProfile = Record<ParserField, "found" | "review" | "missing">;
export type ParserSimulation = {
	workday: ParserProfile;
	greenhouse: ParserProfile;
	partial: boolean;
	columns: boolean;
};

/**
 * Two transparent approximations of field extraction. The structured pass expects contact details at the
 * top and dates within a work section. The flexible pass can recover a role next to a date without a heading.
 * No contact values, file text or job posting are carried into the comparison.
 */
export function simulateParsers(
	raw: RawExtraction,
	doc: ExtractedDocument,
	semantics: ResumeSemantics,
): ParserSimulation {
	const { contact, dates, headings } = semantics;
	const firstHeading = headings.find((heading) => heading.sectionType !== null)?.lineIndex ?? doc.lines.length;
	const header = doc.lines
		.slice(0, Math.min(firstHeading, 8))
		.filter((line) => line.page === 1)
		.map((line) => line.text)
		.join("\n");
	const structuredContact = (values: readonly string[]): ParserProfile["email"] => {
		if (!values.length) return "missing";
		return values.length === 1 && header.includes(values[0] ?? "") ? "found" : "review";
	};
	const flexibleContact = (values: readonly string[]) =>
		values.length === 1 ? "found" : values.length > 1 ? "review" : "missing";

	const sections = new Set<string>();
	const sectionAtLine = new Map<number, string>();
	let current = "";
	const byLine = new Map(headings.map((heading) => [heading.lineIndex, heading]));
	for (const [index, line] of doc.lines.entries()) {
		const heading = byLine.get(index);
		if (heading) current = heading.sectionType ?? "";
		else if (current && line.text.trim()) {
			sections.add(current);
			sectionAtLine.set(index, current);
		}
	}
	const hasContent = (key: ParserField) => (sections.has(key) ? "found" : "missing");
	const ranges = dates.filter((date) => date.kind === "range");
	const workDates = ranges.filter((date) => sectionAtLine.get(date.lineIndex) === "experience");
	const inferredDates = ranges.filter((date) => {
		if (sectionAtLine.has(date.lineIndex)) return false;
		const line = doc.lines[date.lineIndex];
		const previous = doc.lines[date.lineIndex - 1];
		return Boolean(line && (isRoleLike(line) || (previous && previous.page === line.page && isRoleLike(previous))));
	});
	const dateStatus = (entries: typeof ranges) =>
		entries.length === 0 ? "missing" : entries.every((date) => date.parsed && !date.reversed) ? "found" : "review";
	const partial = raw.truncated || !!raw.textReadFailed || !doc.lines.length;
	const columns = doc.pages.some((page) => page.gutter !== null);
	const workday: ParserProfile = {
		name: contact.nameLine ? (header.includes(contact.nameLine) ? "found" : "review") : "missing",
		email: contact.emailLooksSplit ? "review" : structuredContact(contact.emails),
		phone: structuredContact(contact.phones),
		experience: hasContent("experience"),
		dates: dateStatus(workDates),
		education: hasContent("education"),
		skills: hasContent("skills"),
	};
	const greenhouse: ParserProfile = {
		...workday,
		name: contact.nameLine ? "found" : "missing",
		email: contact.emailLooksSplit ? "review" : flexibleContact(contact.emails),
		phone: flexibleContact(contact.phones),
		experience: !sections.has("experience") && inferredDates.length ? "review" : workday.experience,
		dates: dateStatus([...workDates, ...inferredDates]),
	};
	if (columns) {
		for (const key of ["experience", "dates", "education", "skills"] as const) {
			if (workday[key] === "found") workday[key] = "review";
		}
	}
	return { workday, greenhouse, partial, columns };
}
