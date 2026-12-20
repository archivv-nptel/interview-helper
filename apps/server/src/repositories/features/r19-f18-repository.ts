import { interviewHelperFeatureF18Table } from "@reactive-resume/db/schema/features/r19-f18";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F18Repository() {
	return new DrizzleProdFeatureRepository("R19-F18", interviewHelperFeatureF18Table);
}
