import { interviewHelperFeatureF01Table } from "@reactive-resume/db/schema/features/r19-f01";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F01Repository() {
	return new DrizzleProdFeatureRepository("R19-F01", interviewHelperFeatureF01Table);
}
