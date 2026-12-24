import { isEmailValid } from "@/utils/regexValidations";
import { APPLICATION_MESSAGE_MIN, type RegisterField, type RegisterValues } from "../hooks/useRegister";

export const REGISTER_STEPS = ["accountType", "details", "security"] as const;

export type RegisterStep = (typeof REGISTER_STEPS)[number];

/** The text of what is missing or wrong, by field. */
type RegisterErrors = Partial<Record<RegisterField, string>>;

const PASSWORD_MIN = 8;

const isBlank = (value: string) => value.trim().length === 0;

export function getRegisterErrors(step: RegisterStep, values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};

  if (step === "details") {
    const names =
      values.sellerType === "PERSON" ? ["firstName", "lastName"] : ["businessName", "displayName"];
    for (const name of names as RegisterField[]) {
      if (isBlank(values[name])) errors[name] = "registerFieldsRequired";
    }
    if (values.sellerType !== "PERSON" && values.applicationMessage.trim().length < APPLICATION_MESSAGE_MIN) {
      errors.applicationMessage = "applicationMessageTooShort";
    }
    if (!isEmailValid(values.email)) errors.email = "emailError";
  }

  if (step === "security") {
    if (values.password.length < PASSWORD_MIN) errors.password = "passwordError";
    if (!values.confirmPassword || values.password !== values.confirmPassword) {
      errors.confirmPassword = "confirmPasswordError";
    }
  }

  return errors;
}
