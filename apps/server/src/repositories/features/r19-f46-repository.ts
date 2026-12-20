import { interviewHelperFeatureF46Table } from "@reactive-resume/db/schema/features/r19-f46";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F46Repository() {
	return new DrizzleProdFeatureRepository("R19-F46", interviewHelperFeatureF46Table);
}
