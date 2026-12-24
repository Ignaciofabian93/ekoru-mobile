import type { ServiceValues, StepProps } from "../../types";
import BasicFields from "../fields/BasicFields";
import KeywordsField from "../fields/KeywordsField";

export default function ServiceDetailsStep(step: StepProps<ServiceValues>) {
  return (
    <>
      <BasicFields {...step} type="SERVICE" />
      <KeywordsField value={step.values.tags} onChange={(tags) => step.set("tags", tags)} />
    </>
  );
}
