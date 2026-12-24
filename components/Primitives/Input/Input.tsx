import Field from "@/components/Primitives/Field/Field";
import useFieldFocus from "@/components/Primitives/Field/useFieldFocus";
import {
  inputFrameClass,
  inputIconSize,
  inputSizeClass,
  inputTextClass,
  type InputState,
} from "@/design/input";
import { colors } from "@/design/tokens";
import { cn } from "@/utils/cn";
import { Eye, EyeOff, type LucideIcon } from "lucide-react-native";
import { useState, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, TextInput, View, type KeyboardTypeOptions } from "react-native";

type InputType = "text" | "email" | "password" | "number" | "search";

interface InputProps extends ComponentProps<typeof TextInput> {
  label?: string;
  leftIcon?: LucideIcon;
  hint?: string;
  errorMessage?: string;
  type?: InputType;
}

const KEYBOARD: Record<InputType, KeyboardTypeOptions> = {
  text: "default",
  email: "email-address",
  password: "default",
  number: "numeric",
  search: "web-search",
};

const ICON_COLOR: Record<InputState, string> = {
  idle: colors.foregroundTertiary,
  focused: colors.primary,
  error: colors.danger,
};

export default function Input({
  label,
  leftIcon: LeftIcon,
  hint,
  errorMessage,
  type = "text",
  onFocus,
  onBlur,
  className,
  style,
  ...rest
}: InputProps) {
  const { t } = useTranslation();
  const { state, handlers } = useFieldFocus({ onFocus, onBlur }, Boolean(errorMessage));
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === "password";
  const ToggleIcon = isRevealed ? EyeOff : Eye;

  return (
    <Field label={label} hint={hint} errorMessage={errorMessage}>
      <View className="relative justify-center">
        <TextInput
          accessibilityLabel={label}
          secureTextEntry={isPassword && !isRevealed}
          keyboardType={KEYBOARD[type]}
          autoCapitalize={type === "email" ? "none" : "sentences"}
          autoCorrect={type !== "email" && !isPassword}
          maxLength={50}
          placeholderTextColor={colors.inputPlaceholder}
          scrollEnabled={false}
          {...rest}
          {...handlers}
          className={cn(
            inputTextClass,
            inputFrameClass[state],
            inputSizeClass.md,
            "py-0",
            LeftIcon && "pl-9",
            isPassword && "pr-9",
            className,
          )}
          // Android pads the font by default, which leaves the text scrollable inside the field.
          style={[{ includeFontPadding: false }, style]}
        />

        {LeftIcon ? (
          <View className="pointer-events-none absolute left-3">
            <LeftIcon size={inputIconSize.md} color={ICON_COLOR[state]} strokeWidth={2} />
          </View>
        ) : null}

        {isPassword ? (
          <Pressable
            onPress={() => setIsRevealed((revealed) => !revealed)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t(isRevealed ? "common.hidePassword" : "common.showPassword")}
            className="absolute right-3"
          >
            <ToggleIcon size={inputIconSize.md} color={colors.foregroundTertiary} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>
    </Field>
  );
}
