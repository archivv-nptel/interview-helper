import { interviewHelperFeatureF51Table } from "@reactive-resume/db/schema/features/r19-f51";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F51Repository() {
	return new DrizzleProdFeatureRepository("R19-F51", interviewHelperFeatureF51Table);
}
