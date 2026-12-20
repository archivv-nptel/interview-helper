import { interviewHelperFeatureF54Table } from "@reactive-resume/db/schema/features/r19-f54";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F54Repository() {
	return new DrizzleProdFeatureRepository("R19-F54", interviewHelperFeatureF54Table);
}
