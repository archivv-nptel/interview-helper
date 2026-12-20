import { interviewHelperFeatureF44Table } from "@reactive-resume/db/schema/features/r19-f44";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F44Repository() {
	return new DrizzleProdFeatureRepository("R19-F44", interviewHelperFeatureF44Table);
}
