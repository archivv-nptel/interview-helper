import { interviewHelperFeatureF37Table } from "@reactive-resume/db/schema/features/r19-f37";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F37Repository() {
	return new DrizzleProdFeatureRepository("R19-F37", interviewHelperFeatureF37Table);
}
