import { interviewHelperFeatureF55Table } from "@reactive-resume/db/schema/features/r19-f55";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F55Repository() {
	return new DrizzleProdFeatureRepository("R19-F55", interviewHelperFeatureF55Table);
}
