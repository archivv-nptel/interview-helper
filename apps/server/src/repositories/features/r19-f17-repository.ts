import { interviewHelperFeatureF17Table } from "@reactive-resume/db/schema/features/r19-f17";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F17Repository() {
	return new DrizzleProdFeatureRepository("R19-F17", interviewHelperFeatureF17Table);
}
