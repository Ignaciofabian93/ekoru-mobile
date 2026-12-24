import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import {
  iconButtonClass,
  iconButtonColor,
  iconButtonIconSize,
  type IconButtonSize,
  type IconButtonVariant,
} from "@/design/iconButton";
import { cn } from "@/utils/cn";
import type { LucideIcon } from "lucide-react-native";
import { ActivityIndicator, Pressable } from "react-native";

interface IconButtonProps {
  icon: LucideIcon;
  /** Read by screen readers: the icon alone says nothing to them. */
  label: string;
  onPress: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  iconColor?: string;
  /** Fills the icon, e.g. a liked heart. */
  filled?: boolean;
  selected?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function IconButton({
  icon: Icon,
  label,
  onPress,
  variant = "ghost",
  size = "md",
  iconColor = iconButtonColor[variant],
  filled = false,
  selected,
  loading = false,
  disabled = false,
  className,
}: IconButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      hitSlop={size === "sm" ? 6 : 2}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading, selected }}
      className={cn(
        iconButtonClass[variant][size],
        isDisabled ? "opacity-50" : "active:opacity-80",
        className,
      )}
    >
      {variant === "primary" ? <SoftGradient className="absolute inset-0 rounded-full" /> : null}
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : (
        <Icon
          size={iconButtonIconSize[size]}
          strokeWidth={2}
          color={iconColor}
          fill={filled ? iconColor : "transparent"}
        />
      )}
    </Pressable>
  );
}
