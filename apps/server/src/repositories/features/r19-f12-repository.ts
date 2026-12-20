import { interviewHelperFeatureF12Table } from "@reactive-resume/db/schema/features/r19-f12";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F12Repository() {
	return new DrizzleProdFeatureRepository("R19-F12", interviewHelperFeatureF12Table);
}
