import type { ResumeData, SectionItem, SectionType } from "./data";
import type { ResumeDates } from "./dates";
import { isEqual } from "es-toolkit";
import z from "zod";
import { toSafeLink } from "@reactive-resume/utils/link";
import { stripHtml } from "@reactive-resume/utils/string";
import { writableResumeDataSchema } from "./write";

export const CAREER_GRAPH_MIME = "application/ld+json";
const version = "contracts.career.profile.json.v1";
const personId = "_:person";

// A local context avoids network lookups. @json prevents editor keys from being interpreted as linked data.
const context = {
	"@version": 1.1,
	"@vocab": "https://schema.org/",
	url: { "@id": "https://schema.org/url", "@type": "@id" },
	sameAs: { "@id": "https://schema.org/sameAs", "@type": "@id" },
	creatorOf: { "@reverse": "https://schema.org/creator" },
	resumeData: { "@id": "https://github.com/archivv-nptel/interview-helper#resumeData", "@type": "@json" },
} as const;

/** Include custom sections of the same type. Hidden content stays only in the owner's backup. */
function visible<T extends SectionType>(data: ResumeData, type: T): SectionItem<T>[] {
	const sections = [data.sections[type], ...data.customSections.filter((section) => section.type === type)];
	// The custom section schema validates each item against its section's discriminator.
	return sections.flatMap((section) =>
		section.hidden ? [] : (section.items as SectionItem<T>[]).filter((item) => !item.hidden),
	);
}

function webUrl(value: string) {
	const url = toSafeLink(value);
	return url && /^https?:\/\//.test(url) ? { url } : {};
}

function description(html: string) {
	const text = stripHtml(html.replace(/<\/?(?:p|li|br|div)\b[^<>]*>/gi, " ")).replace(/\s+/g, " ");
	return text ? { description: text } : {};
}

function roleDates(dates: ResumeDates | undefined) {
	return {
		...(dates?.start && { startDate: dates.start }),
		...(dates?.end && !dates.present && !dates.expected && { endDate: dates.end }),
	};
}

function careerPerson(data: ResumeData) {
	const { basics, summary } = data;
	return {
		"@id": personId,
		"@type": "Person",
		...(basics.name && { name: basics.name }),
		...(basics.headline && { jobTitle: basics.headline }),
		...(basics.email && { email: basics.email }),
		...(basics.phone && { telephone: basics.phone }),
		...(basics.location && { address: basics.location }),
		...webUrl(basics.website.url),
		...(!summary.hidden && description(summary.content)),
		sameAs: visible(data, "profiles").flatMap((item) => webUrl(item.website.url).url ?? []),
		worksFor: visible(data, "experience").flatMap((item, index) => {
			// Describe the employer once, even for a long history of roles at one company.
			const employer = { "@id": `_:employer${index}` };
			const organization = {
				...employer,
				"@type": "Organization",
				name: item.company,
				...(item.location && { address: item.location }),
				...webUrl(item.website.url),
			};
			return (item.roles.length ? item.roles : [item]).map((role, i) => ({
				"@type": "EmployeeRole",
				roleName: role.position,
				...roleDates(role.dates),
				...description(role.description),
				worksFor: i === 0 ? organization : employer,
			}));
		}),
		affiliation: [
			...visible(data, "education").map((item) => ({
				"@type": "OrganizationRole",
				roleName: [item.degree, item.area].filter(Boolean).join(" · "),
				...roleDates(item.dates),
				...description(item.description),
				affiliation: { "@type": "EducationalOrganization", name: item.school, ...webUrl(item.website.url) },
			})),
			...visible(data, "volunteer").map((item) => ({
				"@type": "OrganizationRole",
				roleName: "Volunteer",
				...roleDates(item.dates),
				...description(item.description),
				affiliation: { "@type": "Organization", name: item.organization, ...webUrl(item.website.url) },
			})),
		],
		hasCredential: visible(data, "certifications").map((item) => ({
			"@type": "EducationalOccupationalCredential",
			name: item.title,
			...(item.issuer && { creator: { "@type": "Organization", name: item.issuer } }),
			...description(item.description),
			...webUrl(item.website.url),
		})),
		creatorOf: [
			...visible(data, "projects").map((item) => ({
				"@type": "CreativeWork",
				name: item.name,
				...(item.period && { temporalCoverage: item.period }),
				...description(item.description),
				...webUrl(item.website.url),
			})),
			...visible(data, "publications").map((item) => ({
				"@type": "CreativeWork",
				name: item.title,
				...(item.dates?.start && { datePublished: item.dates.start }),
				...(item.publisher && { publisher: { "@type": "Organization", name: item.publisher } }),
				...description(item.description),
				...webUrl(item.website.url),
			})),
		],
		award: visible(data, "awards").map((item) => item.title),
		knowsAbout: visible(data, "skills")
			.flatMap((item) => [item.name, ...item.keywords])
			.filter(Boolean),
		knowsLanguage: visible(data, "languages").map((item) => ({
			"@type": "Language",
			name: item.language,
			...(item.fluency && { description: item.fluency }),
		})),
	};
}

/** Export only the portable document, never the account, sharing permissions or request history. */
export function serializeCareerGraph(data: ResumeData): string {
	return JSON.stringify({
		"@context": context,
		"@graph": [
			{
				"@type": "DigitalDocument",
				schemaVersion: version,
				inLanguage: data.metadata.page.locale,
				mainEntity: { "@id": personId },
				resumeData: data,
			},
			careerPerson(data),
		],
	} satisfies CareerGraph);
}

// The native reader can migrate fields or substitute defaults. A v1 backup must survive a write unchanged.
const documentSchema = z.strictObject({
	"@type": z.literal("DigitalDocument"),
	schemaVersion: z.literal(version),
	inLanguage: z.string(),
	mainEntity: z.strictObject({ "@id": z.literal(personId) }),
	resumeData: z.custom<ResumeData>((input) => {
		const result = writableResumeDataSchema.safeParse(input);
		return result.success && isEqual(input, result.data);
	}),
});

/** Check the entire derived node against its source, so a conflicting edit can't be silently discarded. */
export const careerGraphSchema = z
	.strictObject({
		"@context": z.custom<typeof context>((input) => isEqual(input, context)),
		"@graph": z.tuple([documentSchema, z.unknown()]),
	})
	.transform((graph, ctx) => {
		const [document, submitted] = graph["@graph"];
		const person = careerPerson(document.resumeData);
		if (document.inLanguage !== document.resumeData.metadata.page.locale || !isEqual(submitted, person)) {
			ctx.addIssue({ code: "custom", message: "The career graph does not match the resume." });
			return z.NEVER;
		}
		return { "@context": graph["@context"], "@graph": [document, person] } as const;
	});

export type CareerGraph = z.infer<typeof careerGraphSchema>;

export function parseCareerGraph(value: unknown): ResumeData {
	return careerGraphSchema.parse(value)["@graph"][0].resumeData;
}
