import { interviewHelperFeatureF15Table } from "@reactive-resume/db/schema/features/r19-f15";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F15Repository() {
	return new DrizzleProdFeatureRepository("R19-F15", interviewHelperFeatureF15Table);
}
