import { interviewHelperFeatureF68Table } from "@reactive-resume/db/schema/features/r19-f68";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F68Repository() {
	return new DrizzleProdFeatureRepository("R19-F68", interviewHelperFeatureF68Table);
}
