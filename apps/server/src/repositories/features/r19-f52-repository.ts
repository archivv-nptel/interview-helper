import { interviewHelperFeatureF52Table } from "@reactive-resume/db/schema/features/r19-f52";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F52Repository() {
	return new DrizzleProdFeatureRepository("R19-F52", interviewHelperFeatureF52Table);
}
