import { interviewHelperFeatureF09Table } from "@reactive-resume/db/schema/features/r19-f09";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F09Repository() {
	return new DrizzleProdFeatureRepository("R19-F09", interviewHelperFeatureF09Table);
}
