import { interviewHelperFeatureF80Table } from "@reactive-resume/db/schema/features/r19-f80";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F80Repository() {
	return new DrizzleProdFeatureRepository("R19-F80", interviewHelperFeatureF80Table);
}
