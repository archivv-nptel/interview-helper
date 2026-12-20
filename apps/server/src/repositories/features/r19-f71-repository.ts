import { interviewHelperFeatureF71Table } from "@reactive-resume/db/schema/features/r19-f71";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F71Repository() {
	return new DrizzleProdFeatureRepository("R19-F71", interviewHelperFeatureF71Table);
}
