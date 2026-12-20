import { interviewHelperFeatureF30Table } from "@reactive-resume/db/schema/features/r19-f30";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F30Repository() {
	return new DrizzleProdFeatureRepository("R19-F30", interviewHelperFeatureF30Table);
}
