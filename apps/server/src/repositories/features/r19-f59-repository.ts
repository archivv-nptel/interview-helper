import { interviewHelperFeatureF59Table } from "@reactive-resume/db/schema/features/r19-f59";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F59Repository() {
	return new DrizzleProdFeatureRepository("R19-F59", interviewHelperFeatureF59Table);
}
