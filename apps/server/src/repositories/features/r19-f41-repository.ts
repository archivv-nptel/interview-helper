import { interviewHelperFeatureF41Table } from "@reactive-resume/db/schema/features/r19-f41";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F41Repository() {
	return new DrizzleProdFeatureRepository("R19-F41", interviewHelperFeatureF41Table);
}
