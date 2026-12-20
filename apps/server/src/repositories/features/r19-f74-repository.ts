import { interviewHelperFeatureF74Table } from "@reactive-resume/db/schema/features/r19-f74";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F74Repository() {
	return new DrizzleProdFeatureRepository("R19-F74", interviewHelperFeatureF74Table);
}
