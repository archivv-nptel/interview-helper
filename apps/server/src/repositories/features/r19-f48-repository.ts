import { interviewHelperFeatureF48Table } from "@reactive-resume/db/schema/features/r19-f48";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F48Repository() {
	return new DrizzleProdFeatureRepository("R19-F48", interviewHelperFeatureF48Table);
}
