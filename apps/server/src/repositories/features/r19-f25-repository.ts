import { interviewHelperFeatureF25Table } from "@reactive-resume/db/schema/features/r19-f25";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F25Repository() {
	return new DrizzleProdFeatureRepository("R19-F25", interviewHelperFeatureF25Table);
}
