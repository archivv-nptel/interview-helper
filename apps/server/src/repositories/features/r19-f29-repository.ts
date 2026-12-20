import { interviewHelperFeatureF29Table } from "@reactive-resume/db/schema/features/r19-f29";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F29Repository() {
	return new DrizzleProdFeatureRepository("R19-F29", interviewHelperFeatureF29Table);
}
