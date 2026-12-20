import { interviewHelperFeatureF26Table } from "@reactive-resume/db/schema/features/r19-f26";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F26Repository() {
	return new DrizzleProdFeatureRepository("R19-F26", interviewHelperFeatureF26Table);
}
