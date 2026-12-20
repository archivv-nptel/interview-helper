import { interviewHelperFeatureF05Table } from "@reactive-resume/db/schema/features/r19-f05";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F05Repository() {
	return new DrizzleProdFeatureRepository("R19-F05", interviewHelperFeatureF05Table);
}
