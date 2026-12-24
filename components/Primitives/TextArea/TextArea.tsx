import Field from "@/components/Primitives/Field/Field";
import useFieldFocus from "@/components/Primitives/Field/useFieldFocus";
import { inputFrameClass, inputTextClass } from "@/design/input";
import { colors } from "@/design/tokens";
import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { TextInput } from "react-native";

interface TextAreaProps extends ComponentProps<typeof TextInput> {
  label?: string;
  errorMessage?: string;
}

export default function TextArea({
  label,
  errorMessage,
  onFocus,
  onBlur,
  className,
  ...rest
}: TextAreaProps) {
  const { state, handlers } = useFieldFocus({ onFocus, onBlur }, Boolean(errorMessage));

  return (
    <Field label={label} errorMessage={errorMessage}>
      <TextInput
        accessibilityLabel={label}
        multiline
        textAlignVertical="top"
        placeholderTextColor={colors.inputPlaceholder}
        {...rest}
        {...handlers}
        className={cn(inputTextClass, inputFrameClass[state], "h-32 px-3 py-3 text-base", className)}
      />
    </Field>
  );
}
