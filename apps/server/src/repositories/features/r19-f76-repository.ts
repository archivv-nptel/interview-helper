import { interviewHelperFeatureF76Table } from "@reactive-resume/db/schema/features/r19-f76";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F76Repository() {
	return new DrizzleProdFeatureRepository("R19-F76", interviewHelperFeatureF76Table);
}
