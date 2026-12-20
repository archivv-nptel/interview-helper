import { interviewHelperFeatureF56Table } from "@reactive-resume/db/schema/features/r19-f56";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F56Repository() {
	return new DrizzleProdFeatureRepository("R19-F56", interviewHelperFeatureF56Table);
}
