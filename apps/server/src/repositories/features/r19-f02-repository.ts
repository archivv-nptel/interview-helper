import { interviewHelperFeatureF02Table } from "@reactive-resume/db/schema/features/r19-f02";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F02Repository() {
	return new DrizzleProdFeatureRepository("R19-F02", interviewHelperFeatureF02Table);
}
