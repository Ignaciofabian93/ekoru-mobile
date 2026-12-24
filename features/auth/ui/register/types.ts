import type { textFieldProps } from "@/utils/textFieldProps";
import type useRegister from "../../hooks/useRegister";
import type { RegisterField } from "../../hooks/useRegister";

export interface RegisterStepProps {
  form: ReturnType<typeof useRegister>;
  field: (name: RegisterField) => ReturnType<typeof textFieldProps> & { errorMessage?: string };
}
