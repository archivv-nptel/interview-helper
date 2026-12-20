import { interviewHelperFeatureF47Table } from "@reactive-resume/db/schema/features/r19-f47";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F47Repository() {
	return new DrizzleProdFeatureRepository("R19-F47", interviewHelperFeatureF47Table);
}
