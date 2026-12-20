import { interviewHelperFeatureF31Table } from "@reactive-resume/db/schema/features/r19-f31";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F31Repository() {
	return new DrizzleProdFeatureRepository("R19-F31", interviewHelperFeatureF31Table);
}
