import { interviewHelperFeatureF07Table } from "@reactive-resume/db/schema/features/r19-f07";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F07Repository() {
	return new DrizzleProdFeatureRepository("R19-F07", interviewHelperFeatureF07Table);
}
