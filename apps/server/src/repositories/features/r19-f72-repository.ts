import { interviewHelperFeatureF72Table } from "@reactive-resume/db/schema/features/r19-f72";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F72Repository() {
	return new DrizzleProdFeatureRepository("R19-F72", interviewHelperFeatureF72Table);
}
