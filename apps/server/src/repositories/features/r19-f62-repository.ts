import { interviewHelperFeatureF62Table } from "@reactive-resume/db/schema/features/r19-f62";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F62Repository() {
	return new DrizzleProdFeatureRepository("R19-F62", interviewHelperFeatureF62Table);
}
