import { interviewHelperFeatureF04Table } from "@reactive-resume/db/schema/features/r19-f04";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F04Repository() {
	return new DrizzleProdFeatureRepository("R19-F04", interviewHelperFeatureF04Table);
}
