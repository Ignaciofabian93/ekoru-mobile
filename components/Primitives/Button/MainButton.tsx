import { Text } from "@/components/Primitives/Text/Text";
import {
  buttonClass,
  buttonContentClass,
  buttonGradient,
  buttonIconSize,
  buttonLabelColor,
  type ButtonSize,
  type ButtonVariant,
} from "@/design/button";
import usePressScale from "@/hooks/usePressScale";
import { cn } from "@/utils/cn";
import clsx from "clsx";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import { ActivityIndicator, Animated, Pressable, View } from "react-native";

interface MainButtonProps {
  text: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  fullWidth?: boolean;
  className?: string;
}

export default function MainButton({
  text,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  fullWidth = false,
  className,
}: MainButtonProps) {
  const pressScale = usePressScale();
  const isDisabled = disabled || loading;
  const gradient = buttonGradient[variant];
  const color = buttonLabelColor[variant];
  const icon = { size: buttonIconSize[size], color, strokeWidth: 2 };
  const label = loading && loadingText ? loadingText : text;

  return (
    <Animated.View style={pressScale.style} className={clsx(fullWidth && "w-full")}>
      <Pressable
        onPress={onPress}
        {...pressScale.handlers}
        disabled={isDisabled}
        accessibilityRole="button"
        // Without it, Android keeps announcing "busy" once the wait is over.
        accessibilityLabel={label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        className={cn(
          buttonClass[variant][size],
          // Its label is centered: the wide margins would only take room from it
          fullWidth && "w-full px-2",
          isDisabled && "opacity-50",
          className,
        )}
      >
        {gradient ? (
          <LinearGradient
            colors={gradient}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            className="absolute inset-0"
          />
        ) : null}

        <View className={clsx(buttonContentClass[size], loading && "opacity-0")}>
          {LeftIcon ? <LeftIcon {...icon} /> : null}
          <Text
            size={size === "sm" ? "sm" : "base"}
            weight="bold"
            align="center"
            className="shrink"
            style={{ color }}
          >
            {label}
          </Text>
          {RightIcon ? <RightIcon {...icon} /> : null}
        </View>

        {loading ? <ActivityIndicator color={color} size="small" className="absolute" /> : null}
      </Pressable>
    </Animated.View>
  );
}
