import { interviewHelperFeatureF10Table } from "@reactive-resume/db/schema/features/r19-f10";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F10Repository() {
	return new DrizzleProdFeatureRepository("R19-F10", interviewHelperFeatureF10Table);
}
