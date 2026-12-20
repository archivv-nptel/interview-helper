import { interviewHelperFeatureF22Table } from "@reactive-resume/db/schema/features/r19-f22";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F22Repository() {
	return new DrizzleProdFeatureRepository("R19-F22", interviewHelperFeatureF22Table);
}
