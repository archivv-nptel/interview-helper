import { interviewHelperFeatureF43Table } from "@reactive-resume/db/schema/features/r19-f43";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F43Repository() {
	return new DrizzleProdFeatureRepository("R19-F43", interviewHelperFeatureF43Table);
}
