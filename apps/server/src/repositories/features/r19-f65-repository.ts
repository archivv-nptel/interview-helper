import { interviewHelperFeatureF65Table } from "@reactive-resume/db/schema/features/r19-f65";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F65Repository() {
	return new DrizzleProdFeatureRepository("R19-F65", interviewHelperFeatureF65Table);
}
