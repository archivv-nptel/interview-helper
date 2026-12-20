import { interviewHelperFeatureF27Table } from "@reactive-resume/db/schema/features/r19-f27";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F27Repository() {
	return new DrizzleProdFeatureRepository("R19-F27", interviewHelperFeatureF27Table);
}
