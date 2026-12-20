import { interviewHelperFeatureF73Table } from "@reactive-resume/db/schema/features/r19-f73";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F73Repository() {
	return new DrizzleProdFeatureRepository("R19-F73", interviewHelperFeatureF73Table);
}
