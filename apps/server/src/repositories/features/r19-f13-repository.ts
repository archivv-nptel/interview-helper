import { interviewHelperFeatureF13Table } from "@reactive-resume/db/schema/features/r19-f13";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F13Repository() {
	return new DrizzleProdFeatureRepository("R19-F13", interviewHelperFeatureF13Table);
}
