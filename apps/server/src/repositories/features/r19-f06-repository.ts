import { interviewHelperFeatureF06Table } from "@reactive-resume/db/schema/features/r19-f06";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F06Repository() {
	return new DrizzleProdFeatureRepository("R19-F06", interviewHelperFeatureF06Table);
}
