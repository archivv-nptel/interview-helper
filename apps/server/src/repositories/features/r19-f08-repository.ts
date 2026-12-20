import { interviewHelperFeatureF08Table } from "@reactive-resume/db/schema/features/r19-f08";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F08Repository() {
	return new DrizzleProdFeatureRepository("R19-F08", interviewHelperFeatureF08Table);
}
