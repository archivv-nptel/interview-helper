import { interviewHelperFeatureF32Table } from "@reactive-resume/db/schema/features/r19-f32";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F32Repository() {
	return new DrizzleProdFeatureRepository("R19-F32", interviewHelperFeatureF32Table);
}
