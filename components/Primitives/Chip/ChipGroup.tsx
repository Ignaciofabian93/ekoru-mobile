import Chip from "@/components/Primitives/Chip/Chip";
import Field from "@/components/Primitives/Field/Field";
import type { ChipSize } from "@/design/chip";
import { View } from "react-native";

interface ChipGroupProps<T extends string | number> {
  label: string;
  options: readonly { value: T; label: string }[];
  /** Empty until one is picked. */
  value?: T | "";
  onChange: (value: T) => void;
  size?: ChipSize;
  errorMessage?: string;
}

/** A few options in sight, only one picked. For many, use a `Select`. */
export default function ChipGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  size,
  errorMessage,
}: ChipGroupProps<T>) {
  return (
    <Field label={label} errorMessage={errorMessage}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        className="flex flex-row flex-wrap gap-2"
      >
        {options.map((option) => (
          <Chip
            key={option.value}
            role="radio"
            size={size}
            label={option.label}
            selected={option.value === value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </View>
    </Field>
  );
}
