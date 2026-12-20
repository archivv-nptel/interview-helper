import { interviewHelperFeatureF23Table } from "@reactive-resume/db/schema/features/r19-f23";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F23Repository() {
	return new DrizzleProdFeatureRepository("R19-F23", interviewHelperFeatureF23Table);
}
