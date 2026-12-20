import { interviewHelperFeatureF77Table } from "@reactive-resume/db/schema/features/r19-f77";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F77Repository() {
	return new DrizzleProdFeatureRepository("R19-F77", interviewHelperFeatureF77Table);
}
