import Field from "@/components/Primitives/Field/Field";
import { Text } from "@/components/Primitives/Text/Text";
import { inputFrameClass, inputIconSize, inputSizeClass, type InputSize } from "@/design/input";
import { colors } from "@/design/tokens";
import clsx from "clsx";
import { ChevronDown } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View, type ViewInstance } from "react-native";
import type { SelectAnchor } from "./placeDropdown";
import SelectDropdown, { type Option, type SelectValue } from "./SelectDropdown";

export type { Option };

interface SelectProps {
  options: Option[];
  value?: SelectValue;
  onChange: (value: SelectValue) => void;
  label?: string;
  placeholder?: string;
  size?: InputSize;
  disabled?: boolean;
  hint?: string;
  errorMessage?: string;
  searchEnabled?: boolean;
}

export default function Select({
  options,
  value,
  onChange,
  label,
  placeholder,
  size = "md",
  disabled = false,
  hint,
  errorMessage,
  searchEnabled = true,
}: SelectProps) {
  const { t } = useTranslation();
  const triggerRef = useRef<ViewInstance>(null);
  const [anchor, setAnchor] = useState<SelectAnchor | null>(null);
  const selected = options.find((option) => option.value === value);
  const state = errorMessage ? "error" : anchor ? "focused" : "idle";

  const open = () =>
    triggerRef.current?.measureInWindow((x, y, triggerWidth, height) =>
      setAnchor({ x, y, width: triggerWidth, height }),
    );

  const select = (next: SelectValue) => {
    onChange(next);
    setAnchor(null);
  };

  return (
    <Field label={label} hint={hint} errorMessage={errorMessage}>
      <Pressable
        ref={triggerRef}
        onPress={open}
        disabled={disabled}
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityState={{ disabled, expanded: anchor !== null }}
        className={clsx(
          "flex flex-row items-center gap-2",
          inputFrameClass[state],
          inputSizeClass[size],
          disabled && "opacity-50",
        )}
      >
        <Text
          size={size === "sm" ? "xs" : "base"}
          numberOfLines={1}
          className={clsx("flex-1", selected ? "text-input-text" : "text-input-placeholder")}
        >
          {selected?.label ?? placeholder ?? t("common.select")}
        </Text>
        <View className={anchor ? "rotate-180" : "rotate-0"}>
          <ChevronDown
            size={inputIconSize[size]}
            color={errorMessage ? colors.danger : colors.foregroundTertiary}
            strokeWidth={2}
          />
        </View>
      </Pressable>

      {anchor ? (
        <SelectDropdown
          anchor={anchor}
          options={options}
          value={value}
          onSelect={select}
          onClose={() => setAnchor(null)}
          searchEnabled={searchEnabled}
        />
      ) : null}
    </Field>
  );
}
