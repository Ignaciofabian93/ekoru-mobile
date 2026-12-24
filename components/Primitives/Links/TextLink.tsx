import { Text } from "@/components/Primitives/Text/Text";
import type { TextSize } from "@/design/text";
import { colors } from "@/design/tokens";
import { cn } from "@/utils/cn";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react-native";
import { Pressable } from "react-native";

interface TextLinkProps {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  size?: TextSize;
  underlined?: boolean;
  disabled?: boolean;
  className?: string;
}

/** A text to tap: "Forgot your password?", "See all". */
export default function TextLink({
  label,
  onPress,
  icon: Icon,
  size = "sm",
  underlined = false,
  disabled = false,
  className,
}: TextLinkProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      accessibilityRole="link"
      accessibilityState={{ disabled }}
      className={cn("flex flex-row items-center gap-1 self-start active:opacity-70", className)}
    >
      {Icon ? (
        <Icon size={16} strokeWidth={2} color={disabled ? colors.foregroundTertiary : colors.primary} />
      ) : null}
      <Text
        size={size}
        weight="semibold"
        color={disabled ? "tertiary" : "primary"}
        className={clsx("shrink", underlined && "underline")}
      >
        {label}
      </Text>
    </Pressable>
  );
}
