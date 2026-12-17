import { canonicalize } from "./aliases";
import { MAX_NGRAM_LENGTH } from "./ngrams";
import { normalizeForMatching } from "./normalize";
import { splitIntoRuns, tokenize } from "./tokenize";

/**
 * Directed evidence. Working with PostgreSQL can support a discussion of SQL. Knowing SQL alone
 * doesn't establish PostgreSQL experience. Only labels from this vocabulary appear in the report.
 */
const evidence: Readonly<Record<string, readonly string[]>> = {
	SQL: ["PostgreSQL", "MySQL", "SQLite", "SQL Server", "BigQuery"],
	NoSQL: ["MongoDB", "DynamoDB", "Redis", "Cassandra"],
	"Data pipelines": ["Airflow", "Kafka", "Spark", "ETL"],
	"Data warehousing": ["BigQuery", "Snowflake", "Redshift"],
	"Data visualization": ["Tableau", "Power BI", "Looker"],
	"Machine learning": ["PyTorch", "TensorFlow", "scikit-learn", "Deep learning"],
	"Deep learning": ["PyTorch", "TensorFlow"],
	"Generative AI": ["Large language models", "RAG"],
	"Natural language processing": ["spaCy", "NLTK"],
	"Cloud computing": ["AWS", "Azure", "Google Cloud"],
	AWS: ["AWS Lambda", "S3", "EC2", "DynamoDB"],
	"Infrastructure as code": ["Terraform", "Pulumi", "CloudFormation", "Ansible"],
	Containers: ["Docker", "Kubernetes", "Podman"],
	"Container orchestration": ["Kubernetes", "Docker Swarm"],
	"CI/CD": ["GitHub Actions", "GitLab CI", "Jenkins", "CircleCI"],
	Observability: ["Prometheus", "Grafana", "OpenTelemetry", "Datadog"],
	"Version control": ["Git", "Subversion"],
	JavaScript: ["TypeScript", "React", "Node.js", "Vue", "Angular"],
	Python: ["Django", "Flask", "FastAPI", "pandas"],
	Java: ["Spring Boot"],
	"Unit testing": ["Jest", "Vitest", "pytest", "JUnit"],
	"End-to-end testing": ["Playwright", "Cypress", "Selenium"],
	"Test automation": ["Playwright", "Cypress", "Selenium", "pytest", "JUnit"],
	Agile: ["Scrum", "Kanban"],
	"Project management": ["Scrum", "Kanban", "Jira"],
	"Product management": ["Product strategy", "Roadmapping", "User research"],
	"User research": ["Usability testing", "User interviews"],
	Prototyping: ["Figma", "Sketch"],
	Accessibility: ["WCAG", "ARIA", "Screen readers"],
	CRM: ["Salesforce", "HubSpot"],
	"Digital marketing": ["SEO", "Google Ads", "Email marketing"],
	"Web analytics": ["Google Analytics", "Adobe Analytics"],
	Accounting: ["QuickBooks", "Xero"],
	"Financial analysis": ["Financial modeling", "Forecasting"],
	Spreadsheets: ["Excel", "Google Sheets"],
	"Team leadership": ["People management", "Mentoring"],
};
const labels = new Map<string, string>();
for (const [skill, examples] of Object.entries(evidence)) {
	for (const name of [skill, ...examples]) labels.set(canonicalize(name.toLowerCase()), name);
}

const priorityOrder = ["required", "requested", "preferred"] as const;
type Priority = (typeof priorityOrder)[number];
export type SkillGap = {
	skill: string;
	key: string;
	priority: Priority;
	related: readonly string[];
};

const required = /\b(?:required|requirements?|must(?:[- ]haves?)?|essential|minimum qualifications)\b/;
const preferred = /\b(?:preferred|nice[- ]to[- ]have|desirable|bonus|optional|a plus)\b/;
const excluded = /\b(?:not required|no (?:prior )?experience (?:required|needed)|not necessary)\b/;

// A comma can start a new requirement ("SQL required, Python preferred") or continue a list ("SQL, Python required").
const clauseBreak =
	/;|[.!?]\s+|,\s+(?=(?:preferred|required|nice to have)\s*:)|(?<=\b(?:preferred|required|optional|not necessary)),\s+/;

/** Keep contact lines and links out of both the term matcher and the skill graph. */
export function withoutContactDetails(text: string) {
	return text
		.replace(/\S+/g, (word) => (/@|https?:\/\/|www\./i.test(word) ? " " : word))
		.replace(/(?:\+?\d[\d ().-]{6,}\d)/g, " ")
		.replace(
			/^[ \t]*(?:recruiter|contact(?: person)?|hiring manager|apply to|send (?:your )?(?:cv|resume) to)[ \t]*[:-].*$/gim,
			"",
		);
}

function skillsIn(line: string, excluded: readonly string[][] = []) {
	const found = new Set<string>();
	for (const run of splitIntoRuns(line)) {
		const tokens = tokenize(run);
		for (let start = 0; start < tokens.length; start++) {
			const ignored = excluded.find((phrase) => phrase.every((token, offset) => tokens[start + offset] === token));
			if (ignored) {
				start += ignored.length - 1;
				continue;
			}
			for (let end = Math.min(tokens.length, start + MAX_NGRAM_LENGTH); end > start; end--) {
				const skill = labels.get(canonicalize(tokens.slice(start, end).join(" ")));
				if (!skill) continue;
				found.add(skill);
				start = end - 1;
				break;
			}
		}
	}
	return found;
}

/** Literal and alias matches close a gap. Related skills explain possible evidence without claiming a match. */
export function rankSkillGaps(lines: string[], resume: string, excludedPhrases: string[][]): SkillGap[] {
	const requested = new Map<string, Priority>();
	let section: Priority = "requested";
	for (const line of lines.flatMap((text) => normalizeForMatching(text).split(clauseBreak))) {
		if (excluded.test(line)) continue;
		const priority = preferred.test(line) ? "preferred" : required.test(line) ? "required" : undefined;
		const skills = skillsIn(line, excludedPhrases);
		if (priority && (!skills.size || line.includes(":"))) section = priority;
		else if (/^(?:about us|benefits|responsibilities|about the role)\b/.test(line.trim())) section = "requested";
		for (const skill of skills) {
			const current = requested.get(skill);
			const level = priority ?? section;
			if (!current || priorityOrder.indexOf(level) < priorityOrder.indexOf(current)) requested.set(skill, level);
		}
	}
	if (!requested.size) return [];
	const present = skillsIn(normalizeForMatching(resume));
	const gaps: SkillGap[] = [];
	for (const [skill, priority] of requested) {
		if (present.has(skill)) continue;
		const examples = evidence[skill] ?? [];
		gaps.push({
			skill,
			key: canonicalize(skill.toLowerCase()),
			priority,
			related: examples.filter((name) => present.has(name)),
		});
	}
	return gaps.sort(
		(a, b) =>
			priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority) ||
			Number(a.related.length > 0) - Number(b.related.length > 0),
	);
}
