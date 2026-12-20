import { interviewHelperFeatureF69Table } from "@reactive-resume/db/schema/features/r19-f69";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F69Repository() {
	return new DrizzleProdFeatureRepository("R19-F69", interviewHelperFeatureF69Table);
}
