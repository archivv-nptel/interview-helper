import type { ParserField, ParserSimulation, SkillGap } from "@reactive-resume/resume/ats-pdf";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";

const fieldNames: Record<ParserField, () => string> = {
	name: () => t`Name`,
	email: () => t`Email`,
	phone: () => t`Phone`,
	experience: () => t`Experience`,
	dates: () => t`Employment dates`,
	education: () => t`Education`,
	skills: () => t`Skills`,
};

export function ParserComparison({ simulation }: { simulation: ParserSimulation }) {
	const labels = { found: t`Found`, missing: t`Not found`, review: t`Review` };
	return (
		<section className="grid gap-2 rounded-lg border border-line bg-bg p-4">
			<h3 className="t-label">
				<Trans>Parser simulator</Trans>
			</h3>
			<p className="t-small text-ink-2">
				<Trans>
					These estimates use two reading strategies. Actual systems vary. No data goes to Workday or Greenhouse.
				</Trans>
			</p>
			{simulation.partial && (
				<p className="t-small text-warn-text">
					<Trans>Some text could not be checked. Verify missing fields in the original PDF.</Trans>
				</p>
			)}
			<table className="w-full text-start t-small">
				<thead>
					<tr>
						<th className="text-start">
							<Trans>Field</Trans>
						</th>
						<th>Workday</th>
						<th>Greenhouse</th>
					</tr>
				</thead>
				<tbody>
					{(Object.keys(fieldNames) as ParserField[]).map((field) => (
						<tr key={field} className="border-t border-line">
							<th scope="row" className="py-1.5 text-start font-medium">
								{fieldNames[field]()}
							</th>
							{(["workday", "greenhouse"] as const).map((profile) => {
								const status = simulation[profile][field];
								return (
									<td
										key={profile}
										className={status === "found" ? "text-center text-ink-2" : "text-center font-medium text-warn-text"}
									>
										{labels[status]}
									</td>
								);
							})}
						</tr>
					))}
				</tbody>
			</table>
			<p className="t-small text-ink-2">
				<Trans>
					The Workday model looks for contact details at the top and dates under Experience. The Greenhouse model also
					checks later contact details and dates next to job titles.
				</Trans>
			</p>
			{simulation.columns && (
				<p className="t-small text-ink-2">
					<Trans>Columns can mix sections. Check the reading order or try a single column.</Trans>
				</p>
			)}
		</section>
	);
}

export function SkillGaps({ gaps }: { gaps: readonly SkillGap[] | undefined }) {
	if (!gaps?.length) return null;
	const labels = { required: t`Required`, requested: t`Requested`, preferred: t`Preferred` };
	return (
		<section className="grid gap-2 rounded-lg border border-line p-3">
			<h3 className="t-label">
				<Trans>Skills to review</Trans>
			</h3>
			<p className="t-small text-ink-2">
				<Trans>Related skills can help you describe experience. Only add a skill you have used.</Trans>
			</p>
			<ul className="grid gap-2">
				{gaps.map((gap) => {
					const examples = gap.related.join(", ");
					return (
						<li key={gap.key} className="grid gap-0.5 t-small">
							<span className="flex flex-wrap justify-between gap-1">
								<strong>{gap.skill}</strong>
								<span className="text-ink-3">{labels[gap.priority]}</span>
							</span>
							<span className="text-ink-2">
								{examples ? (
									<Trans>Related experience in your resume includes {examples}.</Trans>
								) : (
									<Trans>No related skill found.</Trans>
								)}
							</span>
						</li>
					);
				})}
			</ul>
		</section>
	);
}
