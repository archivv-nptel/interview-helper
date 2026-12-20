import { interviewHelperFeatureF45Table } from "@reactive-resume/db/schema/features/r19-f45";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F45Repository() {
	return new DrizzleProdFeatureRepository("R19-F45", interviewHelperFeatureF45Table);
}
