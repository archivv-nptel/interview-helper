import { interviewHelperFeatureF24Table } from "@reactive-resume/db/schema/features/r19-f24";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F24Repository() {
	return new DrizzleProdFeatureRepository("R19-F24", interviewHelperFeatureF24Table);
}
