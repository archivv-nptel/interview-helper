import { interviewHelperFeatureF34Table } from "@reactive-resume/db/schema/features/r19-f34";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F34Repository() {
	return new DrizzleProdFeatureRepository("R19-F34", interviewHelperFeatureF34Table);
}
