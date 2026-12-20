import { interviewHelperFeatureF11Table } from "@reactive-resume/db/schema/features/r19-f11";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F11Repository() {
	return new DrizzleProdFeatureRepository("R19-F11", interviewHelperFeatureF11Table);
}
