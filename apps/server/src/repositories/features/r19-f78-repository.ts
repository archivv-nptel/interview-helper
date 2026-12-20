import { interviewHelperFeatureF78Table } from "@reactive-resume/db/schema/features/r19-f78";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F78Repository() {
	return new DrizzleProdFeatureRepository("R19-F78", interviewHelperFeatureF78Table);
}
