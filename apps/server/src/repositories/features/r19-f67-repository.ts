import { interviewHelperFeatureF67Table } from "@reactive-resume/db/schema/features/r19-f67";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F67Repository() {
	return new DrizzleProdFeatureRepository("R19-F67", interviewHelperFeatureF67Table);
}
