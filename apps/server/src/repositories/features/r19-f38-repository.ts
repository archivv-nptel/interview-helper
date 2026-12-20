import { interviewHelperFeatureF38Table } from "@reactive-resume/db/schema/features/r19-f38";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F38Repository() {
	return new DrizzleProdFeatureRepository("R19-F38", interviewHelperFeatureF38Table);
}
