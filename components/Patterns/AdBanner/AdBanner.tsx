import { Text } from "@/components/Primitives/Text/Text";
import { adBanner, borderRadius, colors, shadows, type AdBannerVariant } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight } from "lucide-react-native";
import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";

export type { AdBannerVariant };

export interface AdBannerProps {
  icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  title?: string;
  description?: string;
  ctaText: string;
  onPress: () => void;
  /** Section colour: green = marketplace, sky = stores, charcoal = services, … */
  variant?: AdBannerVariant;
  style?: StyleProp<ViewStyle>;
}

/**
 * A promotional band pointing at a site section — the web app's `AdBanner` as
 * it renders on a phone: an eco gradient card with decorative circles, a
 * centred icon tile, title and copy, and a full-width white pill CTA whose
 * accent follows the variant.
 */
export default function AdBanner({
  icon: Icon,
  title,
  description,
  ctaText,
  onPress,
  variant = "green",
  style,
}: AdBannerProps) {
  const tone = adBanner[variant];

  return (
    <View style={[styles.shadow, style]}>
      <LinearGradient
        colors={tone.gradient}
        start={{ x: 0, y: tone.diagonal ? 0 : 0.5 }}
        end={{ x: 1, y: tone.diagonal ? 1 : 0.5 }}
        style={styles.banner}
      >
        <View style={[styles.decor, styles.decorTop]} />
        <View style={[styles.decor, styles.decorBottom]} />

        <View style={styles.content}>
          {Icon && (
            <View style={styles.iconTile}>
              <Icon size={30} color={colors.white} strokeWidth={1.75} />
            </View>
          )}

          <View style={styles.body}>
            {title ? (
              <Text size="base" weight="bold" color="white" align="center">
                {title}
              </Text>
            ) : null}
            {description ? (
              <Text size="sm" color="white" align="center" style={styles.description}>
                {description}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={onPress}
            accessibilityRole="link"
            style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          >
            <Text size="sm" weight="bold" style={{ color: tone.accent }}>
              {ctaText}
            </Text>
            <ArrowRight size={16} strokeWidth={2.5} color={tone.accent} />
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: borderRadius["2xl"],
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  banner: {
    borderRadius: borderRadius["2xl"],
    overflow: "hidden",
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  decor: {
    position: "absolute",
    borderRadius: borderRadius.full,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  decorTop: {
    width: 160,
    height: 160,
    top: -56,
    right: -40,
  },
  decorBottom: {
    width: 144,
    height: 144,
    bottom: -64,
    left: -32,
  },
  content: {
    alignItems: "center",
    gap: 16,
  },
  iconTile: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  body: {
    alignSelf: "stretch",
    gap: 4,
  },
  description: {
    opacity: 0.8,
    lineHeight: 20,
  },
  cta: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    ...shadows.sm,
  },
  ctaPressed: {
    opacity: 0.85,
  },
});
