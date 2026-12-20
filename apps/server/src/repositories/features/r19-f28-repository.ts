import { interviewHelperFeatureF28Table } from "@reactive-resume/db/schema/features/r19-f28";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F28Repository() {
	return new DrizzleProdFeatureRepository("R19-F28", interviewHelperFeatureF28Table);
}
