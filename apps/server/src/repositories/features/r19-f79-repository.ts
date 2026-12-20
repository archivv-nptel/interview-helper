import { interviewHelperFeatureF79Table } from "@reactive-resume/db/schema/features/r19-f79";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F79Repository() {
	return new DrizzleProdFeatureRepository("R19-F79", interviewHelperFeatureF79Table);
}
