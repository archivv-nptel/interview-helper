import { interviewHelperFeatureF16Table } from "@reactive-resume/db/schema/features/r19-f16";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F16Repository() {
	return new DrizzleProdFeatureRepository("R19-F16", interviewHelperFeatureF16Table);
}
