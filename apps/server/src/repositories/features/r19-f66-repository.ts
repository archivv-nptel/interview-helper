import { interviewHelperFeatureF66Table } from "@reactive-resume/db/schema/features/r19-f66";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F66Repository() {
	return new DrizzleProdFeatureRepository("R19-F66", interviewHelperFeatureF66Table);
}
