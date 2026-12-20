import { interviewHelperFeatureF36Table } from "@reactive-resume/db/schema/features/r19-f36";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F36Repository() {
	return new DrizzleProdFeatureRepository("R19-F36", interviewHelperFeatureF36Table);
}
