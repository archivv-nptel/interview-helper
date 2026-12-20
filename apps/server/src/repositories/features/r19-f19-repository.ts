import { interviewHelperFeatureF19Table } from "@reactive-resume/db/schema/features/r19-f19";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F19Repository() {
	return new DrizzleProdFeatureRepository("R19-F19", interviewHelperFeatureF19Table);
}
