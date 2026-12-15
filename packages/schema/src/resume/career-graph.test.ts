import { expect, it } from "vite-plus/test";
import jsonld from "jsonld";
import { careerGraphSchema, parseCareerGraph, serializeCareerGraph } from "./career-graph";
import { parseResumeData } from "./data";
import { defaultResumeData } from "./default";
import { sampleResumeData } from "./sample";

it.each([defaultResumeData, sampleResumeData, parseResumeData(sampleResumeData)])(
	"round-trips the entire resume through JSON-LD without migrating the input",
	(source) => {
		const data = structuredClone(source);
		data.metadata.notes = "<p>Private notes</p>";
		data.metadata.page.locale = "fr-FR";
		data.metadata.web = { showCredit: false, css: "h1 { color: teal; }" };
		data.metadata.fileName = "Résumé";
		data.extension = { "@context": "opaque", items: [null, false, 0] };
		const original = structuredClone(data);
		const text = serializeCareerGraph(data);
		expect(parseCareerGraph(JSON.parse(text))).toStrictEqual(original);
		expect(data).toStrictEqual(original);
	},
);

it("expands to Schema.org offline, with an opaque JSON literal and one linked candidate", async () => {
	const graph = JSON.parse(serializeCareerGraph(parseResumeData(sampleResumeData)));
	const expanded = await jsonld.expand(graph, {
		documentLoader: async () => {
			throw new Error("Unexpected remote context");
		},
	});
	expect(expanded).toContainEqual(
		expect.objectContaining({
			"https://schema.org/mainEntity": [{ "@id": "_:person" }],
			"https://github.com/archivv-nptel/interview-helper#resumeData": [
				{ "@type": "@json", "@value": graph["@graph"][0].resumeData },
			],
		}),
	);
	expect(expanded).toContainEqual(
		expect.objectContaining({
			"@id": "_:person",
			"@type": ["https://schema.org/Person"],
			"https://schema.org/name": [{ "@value": sampleResumeData.basics.name }],
			"https://schema.org/knowsAbout": expect.arrayContaining([{ "@value": "C#" }]),
			"https://schema.org/worksFor": expect.arrayContaining([
				expect.objectContaining({ "https://schema.org/startDate": [{ "@value": "2022-03" }] }),
			]),
		}),
	);
});

it("links successive roles to one employer and keeps hidden facts out of the Person node", () => {
	const data = structuredClone(sampleResumeData);
	const [job] = data.sections.experience.items;
	if (!job) throw new Error("Missing fixture job");
	job.roles = ["Senior", "Junior"].map((position) => ({ id: position, position, period: "", description: "" }));
	data.sections.skills.hidden = true;
	data.sections.profiles.items = data.sections.profiles.items.map((profile) => ({ ...profile, hidden: true }));
	data.summary.hidden = true;
	const graph = JSON.parse(serializeCareerGraph(data));
	const person = graph["@graph"][1];
	expect(person.worksFor).toHaveLength(2 + (data.customSections[0]?.items.length ?? 0));
	expect(person.worksFor[0]).toMatchObject({ roleName: "Senior", worksFor: { name: job.company } });
	expect(person.worksFor[1]).toMatchObject({
		roleName: "Junior",
		worksFor: { "@id": person.worksFor[0].worksFor["@id"] },
	});
	expect(person).toMatchObject({ knowsAbout: [], sameAs: [] });
	expect(person).not.toHaveProperty("description");
	expect(parseCareerGraph(graph)).toStrictEqual(data);
});

it("rejects schema drift, conflicting projections and data that would be silently corrected", () => {
	const graph = JSON.parse(serializeCareerGraph(defaultResumeData));
	const [doc, person] = graph["@graph"];
	const replaceDocument = (fields: object) => ({ ...graph, "@graph": [{ ...doc, ...fields }, person] });
	for (const invalid of [
		{ ...graph, "@context": "https://example.com/untrusted" },
		{ ...graph, "@graph": [doc, { ...person, name: "Different" }] },
		{ ...graph, "@graph": [doc, person, person] },
		replaceDocument({ schemaVersion: "v2" }),
		replaceDocument({ mainEntity: { "@id": "_:other" } }),
		replaceDocument({ unexpected: true }),
		replaceDocument({ resumeData: null }),
		replaceDocument({ resumeData: { ...defaultResumeData, picture: { ...defaultResumeData.picture, fit: "broken" } } }),
	])
		expect(careerGraphSchema.safeParse(invalid).success).toBe(false);
});
