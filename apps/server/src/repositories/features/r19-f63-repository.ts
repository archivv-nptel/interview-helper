import { interviewHelperFeatureF63Table } from "@reactive-resume/db/schema/features/r19-f63";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F63Repository() {
	return new DrizzleProdFeatureRepository("R19-F63", interviewHelperFeatureF63Table);
}
