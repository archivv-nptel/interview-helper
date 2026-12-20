import { interviewHelperFeatureF60Table } from "@reactive-resume/db/schema/features/r19-f60";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F60Repository() {
	return new DrizzleProdFeatureRepository("R19-F60", interviewHelperFeatureF60Table);
}
