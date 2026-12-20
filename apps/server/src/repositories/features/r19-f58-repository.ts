import { interviewHelperFeatureF58Table } from "@reactive-resume/db/schema/features/r19-f58";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F58Repository() {
	return new DrizzleProdFeatureRepository("R19-F58", interviewHelperFeatureF58Table);
}
