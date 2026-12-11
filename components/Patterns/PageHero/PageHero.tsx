import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { heroFrameStyle, useHeroSize } from "@/design/hero";
import React from "react";
import { ImageBackground, type ImageSourcePropType, StyleSheet, View } from "react-native";

const DEFAULT_WALLPAPER = require("@/assets/images/wallpaper-1.jpg");

export interface PageHeroProps {
  /** Already-translated heading. */
  title: string;
  subtitle?: string;
  wallpaper?: ImageSourcePropType;
  /** Optional row above the heading, e.g. a breadcrumb trail. */
  top?: React.ReactNode;
}

/**
 * Hero for a section landing page — the web app's `PageHero`: a wallpaper in
 * the same rounded frame as the home carousel, under a dark scrim, with the
 * heading and subtitle centred in white.
 */
export function PageHero({ title, subtitle, wallpaper = DEFAULT_WALLPAPER, top }: PageHeroProps) {
  const { width, height } = useHeroSize();

  return (
    <ImageBackground
      source={wallpaper}
      resizeMode="cover"
      style={[heroFrameStyle, { width, height }]}
      accessibilityRole="header"
    >
      <View style={styles.overlay} />
      {top ? <View style={styles.top}>{top}</View> : null}
      <View style={styles.content}>
        <Title level="h1" size="h2" weight="semibold" color="white" align="center">
          {title}
        </Title>
        {subtitle ? (
          <Text size="lg" weight="semibold" color="white" align="center" style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  top: {
    paddingHorizontal: 12,
    paddingTop: 14,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  subtitle: {
    opacity: 0.9,
  },
});

export default PageHero;
