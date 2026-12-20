import { interviewHelperFeatureF35Table } from "@reactive-resume/db/schema/features/r19-f35";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F35Repository() {
	return new DrizzleProdFeatureRepository("R19-F35", interviewHelperFeatureF35Table);
}
