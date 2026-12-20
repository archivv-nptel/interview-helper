import { interviewHelperFeatureF03Table } from "@reactive-resume/db/schema/features/r19-f03";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F03Repository() {
	return new DrizzleProdFeatureRepository("R19-F03", interviewHelperFeatureF03Table);
}
