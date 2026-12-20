import { interviewHelperFeatureF20Table } from "@reactive-resume/db/schema/features/r19-f20";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F20Repository() {
	return new DrizzleProdFeatureRepository("R19-F20", interviewHelperFeatureF20Table);
}
