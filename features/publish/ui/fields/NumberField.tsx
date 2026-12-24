import Input from "@/components/Primitives/Input/Input";
import type { LucideIcon } from "lucide-react-native";
import { toDecimal, toDigits } from "../../utils/fields";

interface NumberFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Off, only whole numbers. */
  decimals?: boolean;
  placeholder?: string;
  leftIcon?: LucideIcon;
  hint?: string;
  errorMessage?: string;
}

/** A text field that only takes numbers. */
export default function NumberField({ onChange, decimals = false, ...input }: NumberFieldProps) {
  return (
    <Input
      {...input}
      onChangeText={(text) => onChange(decimals ? toDecimal(text) : toDigits(text))}
      keyboardType={decimals ? "decimal-pad" : "number-pad"}
      // The API takes whole numbers up to two thousand million
      maxLength={9}
    />
  );
}
