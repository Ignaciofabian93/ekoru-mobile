import { button as buttonSizes, colors, fontFamily, spacing } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import React, { useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

// ─── Variant / Size types ─────────────────────────────────────────────────────

type Variant =
  | "primary"
  | "secondary"
  | "secondary_outline"
  | "outline"
  | "ghost"
  | "success"
  | "warning"
  | "error"
  // legacy alias kept for backward compatibility
  | "filled";

type Size = "sm" | "md" | "lg";

// ─── Props ────────────────────────────────────────────────────────────────────

export interface MainButtonProps {
  text: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  /** Icon component (from lucide-react-native) or a JSX element */
  leftIcon?: LucideIcon | React.ReactElement;
  /** Icon component (from lucide-react-native) or a JSX element */
  rightIcon?: LucideIcon | React.ReactElement;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

// ─── Size map ─────────────────────────────────────────────────────────────────

const SIZE_MAP: Record<
  Size,
  {
    py: number;
    px: number;
    fontSize: number;
    iconSize: number;
    gap: number;
    radius: number;
    minHeight: number;
  }
> = {
  sm: {
    py: spacing[2],
    px: buttonSizes.sm.paddingHorizontal,
    fontSize: buttonSizes.sm.fontSize,
    iconSize: buttonSizes.sm.iconSize,
    gap: spacing[1],
    radius: buttonSizes.sm.borderRadius,
    minHeight: buttonSizes.sm.minHeight,
  },
  md: {
    py: spacing[3],
    px: buttonSizes.md.paddingHorizontal,
    fontSize: buttonSizes.md.fontSize,
    iconSize: buttonSizes.md.iconSize,
    gap: spacing[2],
    radius: buttonSizes.md.borderRadius,
    minHeight: buttonSizes.md.minHeight,
  },
  lg: {
    py: spacing[4],
    px: buttonSizes.lg.paddingHorizontal,
    fontSize: buttonSizes.lg.fontSize,
    iconSize: buttonSizes.lg.iconSize,
    gap: spacing[2],
    radius: buttonSizes.lg.borderRadius,
    minHeight: buttonSizes.lg.minHeight,
  },
};

// ─── Variant style map ────────────────────────────────────────────────────────
// Mirrors the web app's `design/button.ts`: filled variants are left→right
// gradients with a matching 1px border; `outline` is the cyan-dark outline the
// web uses for secondary actions; `ghost` is plain text on transparent.

interface VariantStyle {
  /** Left → right gradient stops; omitted for flat variants. */
  gradient?: readonly [string, string, ...string[]];
  bg: string;
  border: string;
  textColor: string;
}

const PRIMARY: VariantStyle = {
  gradient: [colors.primaryDark, colors.primary, colors.primaryLight],
  bg: colors.primary,
  border: colors.primary,
  textColor: colors.onPrimary,
};

const OUTLINE: VariantStyle = {
  bg: colors.surface,
  border: colors.secondaryDark,
  textColor: colors.secondaryDark,
};

const VARIANT_MAP: Record<Variant, VariantStyle> = {
  primary: PRIMARY,
  filled: PRIMARY,
  secondary: {
    gradient: [colors.secondaryDark, "rgba(14,116,144,0.6)"],
    bg: colors.secondaryDark,
    border: colors.secondaryDark,
    textColor: colors.onPrimary,
  },
  outline: OUTLINE,
  secondary_outline: OUTLINE,
  ghost: {
    bg: "transparent",
    border: "transparent",
    textColor: colors.foreground,
  },
  success: {
    gradient: [colors.success, "rgba(34,197,94,0.6)"],
    bg: colors.success,
    border: colors.success,
    textColor: colors.onPrimary,
  },
  warning: {
    gradient: [colors.warning, "rgba(234,179,8,0.6)"],
    bg: colors.warning,
    border: colors.warning,
    textColor: colors.onPrimary,
  },
  error: {
    gradient: [colors.dangerDark, "rgba(220,38,38,0.6)"],
    bg: colors.dangerDark,
    border: colors.dangerDark,
    textColor: colors.onPrimary,
  },
};

// ─── Helper: render icon ──────────────────────────────────────────────────────

function renderIcon(icon: LucideIcon | React.ReactElement, size: number, color: string): React.ReactNode {
  if (React.isValidElement(icon)) return icon;
  const Icon = icon as LucideIcon;
  return <Icon size={size} color={color} strokeWidth={2} />;
}

// ─── Component ────────────────────────────────────────────────────────────────

const MainButton = React.forwardRef<View, MainButtonProps>(
  (
    {
      text,
      onPress,
      variant = "primary",
      size = "md",
      loading = false,
      loadingText,
      disabled = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      style: customStyle,
    },
    ref,
  ) => {
    const s = SIZE_MAP[size];
    const v = VARIANT_MAP[variant];
    const isDisabled = disabled || loading;
    const label = loading && loadingText ? loadingText : text;

    // ── Press animation (RN Animated — no Reanimated) ─────────────────────────
    const scale = useRef(new Animated.Value(1)).current;
    const animatedStyle = { transform: [{ scale }] };

    const handlePressIn = () => {
      Animated.spring(scale, {
        toValue: 0.96,
        useNativeDriver: true,
        speed: 40,
        bounciness: 4,
      }).start();
    };
    const handlePressOut = () => {
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 40,
        bounciness: 4,
      }).start();
    };

    return (
      <Animated.View ref={ref} style={[animatedStyle, fullWidth && styles.fullWidth]}>
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={isDisabled}
          style={[
            styles.base,
            {
              paddingVertical: s.py,
              paddingHorizontal: s.px,
              borderRadius: s.radius,
              minHeight: s.minHeight,
              backgroundColor: v.gradient ? "transparent" : v.bg,
              borderWidth: 1,
              borderColor: v.border,
              opacity: isDisabled ? 0.5 : 1,
            },
            fullWidth && styles.fullWidth,
            customStyle,
          ]}
        >
          {v.gradient && (
            <LinearGradient
              colors={v.gradient}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          )}

          {/* Content row — hidden behind spinner while loading */}
          <View style={[styles.content, { gap: s.gap, opacity: loading ? 0 : 1 }]}>
            {leftIcon && renderIcon(leftIcon, s.iconSize, v.textColor)}
            <Text style={[styles.text, { fontSize: s.fontSize, color: v.textColor }]}>{label}</Text>
            {rightIcon && renderIcon(rightIcon, s.iconSize, v.textColor)}
          </View>

          {/* Spinner overlay */}
          {loading && <ActivityIndicator color={v.textColor} size="small" style={styles.spinner} />}
        </Pressable>
      </Animated.View>
    );
  },
);

MainButton.displayName = "MainButton";

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    minWidth: 140,
    overflow: "hidden",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  spinner: {
    position: "absolute",
  },
  fullWidth: {
    width: "100%",
  },
  text: {
    fontFamily: fontFamily.bold,
    textAlign: "center",
  },
});

export default MainButton;
export { MainButton };
