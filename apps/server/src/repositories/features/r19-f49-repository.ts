import { interviewHelperFeatureF49Table } from "@reactive-resume/db/schema/features/r19-f49";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F49Repository() {
	return new DrizzleProdFeatureRepository("R19-F49", interviewHelperFeatureF49Table);
}
