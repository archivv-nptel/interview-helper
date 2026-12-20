import { interviewHelperFeatureF75Table } from "@reactive-resume/db/schema/features/r19-f75";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F75Repository() {
	return new DrizzleProdFeatureRepository("R19-F75", interviewHelperFeatureF75Table);
}
