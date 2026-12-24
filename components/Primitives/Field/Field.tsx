import { Text } from "@/components/Primitives/Text/Text";
import type { ReactNode } from "react";
import { View } from "react-native";

interface FieldProps {
  label?: string;
  /** What to know before filling it in. */
  hint?: string;
  errorMessage?: string;
  children: ReactNode;
}

/** Label on top, hint or error below: the frame every form control shares. */
export default function Field({ label, hint, errorMessage, children }: FieldProps) {
  return (
    <View className="flex w-full flex-col gap-1.5">
      {label ? (
        <Text size="sm" weight="medium">
          {label}
        </Text>
      ) : null}
      {children}
      {errorMessage ? (
        <Text size="xs" color="error" accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      ) : hint ? (
        <Text size="xs" color="secondary">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
