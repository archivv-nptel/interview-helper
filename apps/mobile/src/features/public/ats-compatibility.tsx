import type { ParserSimulation, SkillGap } from "@reactive-resume/resume/ats-pdf";
import { t } from "@lingui/core/macro";
import { View } from "react-native";
import { parserFields } from "@reactive-resume/resume/ats-pdf";
import { Text } from "@/ui";

export function ParserComparison({ simulation }: { simulation: ParserSimulation }) {
	const names = {
		name: t`Name`,
		email: t`Email`,
		phone: t`Phone`,
		experience: t`Experience`,
		dates: t`Employment dates`,
		education: t`Education`,
		skills: t`Skills`,
	};
	const labels = { found: t`Found`, missing: t`Not found`, review: t`Review` };
	return (
		<View style={{ gap: 12 }}>
			<Text variant="heading">{t`Parser simulator`}</Text>
			<Text variant="body">{t`These estimates use two reading strategies. Actual systems vary. No data goes to Workday or Greenhouse.`}</Text>
			{simulation.partial && (
				<Text variant="body">{t`Some text could not be checked. Verify missing fields in the original PDF.`}</Text>
			)}
			{parserFields.map((key) => (
				<View key={key} style={{ gap: 2 }} accessible>
					<Text variant="label">{names[key]}</Text>
					<Text variant="ui">Workday · {labels[simulation.workday[key]]}</Text>
					<Text variant="ui">Greenhouse · {labels[simulation.greenhouse[key]]}</Text>
				</View>
			))}
			<Text variant="body">{t`The Workday model looks for contact details at the top and dates under Experience. The Greenhouse model also checks later contact details and dates next to job titles.`}</Text>
			{simulation.columns && (
				<Text variant="body">{t`Columns can mix sections. Check the reading order or try a single column.`}</Text>
			)}
		</View>
	);
}

export function SkillGaps({ gaps }: { gaps: readonly SkillGap[] | undefined }) {
	if (!gaps?.length) return null;
	const labels = { required: t`Required`, requested: t`Requested`, preferred: t`Preferred` };
	return (
		<View style={{ gap: 10 }}>
			<Text variant="heading">{t`Skills to review`}</Text>
			<Text variant="body">{t`Related skills can help you describe experience. Only add a skill you have used.`}</Text>
			{gaps.map((gap) => {
				const examples = gap.related.join(", ");
				return (
					<View key={gap.key} style={{ gap: 2 }}>
						<Text variant="label">
							{gap.skill} · {labels[gap.priority]}
						</Text>
						<Text variant="body">
							{examples ? t`Related experience in your resume includes ${examples}.` : t`No related skill found.`}
						</Text>
					</View>
				);
			})}
		</View>
	);
}
