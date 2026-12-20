import { interviewHelperFeatureF14Table } from "@reactive-resume/db/schema/features/r19-f14";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F14Repository() {
	return new DrizzleProdFeatureRepository("R19-F14", interviewHelperFeatureF14Table);
}
