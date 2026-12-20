import { interviewHelperFeatureF21Table } from "@reactive-resume/db/schema/features/r19-f21";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F21Repository() {
	return new DrizzleProdFeatureRepository("R19-F21", interviewHelperFeatureF21Table);
}
