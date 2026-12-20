import { interviewHelperFeatureF50Table } from "@reactive-resume/db/schema/features/r19-f50";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F50Repository() {
	return new DrizzleProdFeatureRepository("R19-F50", interviewHelperFeatureF50Table);
}
