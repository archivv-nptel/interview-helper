import { interviewHelperFeatureF57Table } from "@reactive-resume/db/schema/features/r19-f57";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F57Repository() {
	return new DrizzleProdFeatureRepository("R19-F57", interviewHelperFeatureF57Table);
}
