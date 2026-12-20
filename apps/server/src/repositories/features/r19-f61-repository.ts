import { interviewHelperFeatureF61Table } from "@reactive-resume/db/schema/features/r19-f61";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F61Repository() {
	return new DrizzleProdFeatureRepository("R19-F61", interviewHelperFeatureF61Table);
}
