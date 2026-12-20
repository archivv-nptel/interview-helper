import { interviewHelperFeatureF64Table } from "@reactive-resume/db/schema/features/r19-f64";
import { DrizzleProdFeatureRepository } from "../prod-foundation-repository";

export function createR19F64Repository() {
	return new DrizzleProdFeatureRepository("R19-F64", interviewHelperFeatureF64Table);
}
