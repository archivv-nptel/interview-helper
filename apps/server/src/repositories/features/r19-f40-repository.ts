import { interviewHelperFeatureF40Table } from "@reactive-resume/db/schema/features/r19-f40";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F40Repository() {
	return new DrizzleProdFeatureRepository("R19-F40", interviewHelperFeatureF40Table);
}
