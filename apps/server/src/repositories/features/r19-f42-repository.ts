import { interviewHelperFeatureF42Table } from "@reactive-resume/db/schema/features/r19-f42";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F42Repository() {
	return new DrizzleProdFeatureRepository("R19-F42", interviewHelperFeatureF42Table);
}
