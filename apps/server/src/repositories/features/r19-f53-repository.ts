import { interviewHelperFeatureF53Table } from "@reactive-resume/db/schema/features/r19-f53";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F53Repository() {
	return new DrizzleProdFeatureRepository("R19-F53", interviewHelperFeatureF53Table);
}
