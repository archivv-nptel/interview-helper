import { interviewHelperFeatureF70Table } from "@reactive-resume/db/schema/features/r19-f70";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F70Repository() {
	return new DrizzleProdFeatureRepository("R19-F70", interviewHelperFeatureF70Table);
}
