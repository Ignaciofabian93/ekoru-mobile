import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { heroFrameStyle, useHeroSize } from "@/design/hero";
import {
  borderRadius,
  colors,
  iconSize,
  iconStroke,
  letterSpacing,
  type GradientStops,
} from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, type LucideIcon } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, StyleSheet, View, type ViewToken } from "react-native";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";

const AUTO_PLAY_INTERVAL = 4500;

export interface HeroSlide {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  cta: string;
  gradient: GradientStops;
  Icon: LucideIcon;
  onPress: () => void;
}

// ─── Slide ────────────────────────────────────────────────────────────────────

function SlideItem({ item, width, height }: { item: HeroSlide; width: number; height: number }) {
  const { Icon } = item;

  return (
    <View style={[styles.slide, { width, height }]}>
      <LinearGradient
        colors={item.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative circles */}
      <View style={[styles.circle, styles.circleTR]} />
      <View style={[styles.circle, styles.circleBL]} />
      <View style={[styles.circle, styles.circleMid]} />

      {/* Bottom scrim */}
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.52)"]}
        style={styles.scrim}
        pointerEvents="none"
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.iconBadge}>
            <Icon size={iconSize.md} color={colors.onPrimary} strokeWidth={iconStroke.default} />
          </View>
          <Title level="h6" color="white">
            {item.label}
          </Title>
        </View>

        <View style={styles.textBlock}>
          <Title
            level="h2"
            color="white"
            style={{ lineHeight: 33, letterSpacing: letterSpacing.tight }}
          >
            {item.title}
          </Title>
          <Text size="sm" color="white" style={styles.subtitle} numberOfLines={2}>
            {item.subtitle}
          </Text>
          <Pressable
            onPress={item.onPress}
            accessibilityRole="link"
            hitSlop={8}
            style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          >
            <Text size="sm" weight="semibold" color="white">
              {item.cta}
            </Text>
            <ArrowRight size={iconSize.xs} color={colors.onPrimary} strokeWidth={iconStroke.strong} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// ─── HeroCarousel ─────────────────────────────────────────────────────────────

/**
 * The home hero — the web app's `HeroCarousel`: one gradient slide per site
 * section inside the rounded hero frame, auto-advancing, with pill dots.
 */
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const { width, height } = useHeroSize();
  const listRef = useRef<FlatList<HeroSlide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const indexRef = useRef(0);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isUserScrolling = useRef(false);

  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    if (slides.length < 2) return;
    autoPlayRef.current = setInterval(() => {
      if (isUserScrolling.current) return;
      const next = (indexRef.current + 1) % slides.length;
      listRef.current?.scrollToOffset({ offset: next * width, animated: true });
    }, AUTO_PLAY_INTERVAL);
  }, [slides.length, width]);

  useEffect(() => {
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [startAutoPlay]);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems[0];
    if (first?.index != null) {
      indexRef.current = first.index;
      setCurrentIndex(first.index);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  return (
    <View style={[heroFrameStyle, { width, height }]}>
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SlideItem item={item} width={width} height={height} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onScrollBeginDrag={() => {
          isUserScrolling.current = true;
        }}
        onScrollEndDrag={() => {
          isUserScrolling.current = false;
          startAutoPlay();
        }}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      />

      <View style={styles.dots} pointerEvents="none">
        {slides.map((slide, index) => (
          <View
            key={slide.id}
            style={[
              styles.dot,
              index === currentIndex ? styles.dotActive : styles.dotIdle,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  slide: {
    overflow: "hidden",
  },
  circle: {
    position: "absolute",
    borderRadius: borderRadius.full,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  circleTR: {
    width: 300,
    height: 300,
    top: -100,
    right: -80,
  },
  circleBL: {
    width: 220,
    height: 220,
    bottom: -70,
    left: -70,
  },
  circleMid: {
    width: 100,
    height: 100,
    top: "28%",
    right: "22%",
    backgroundColor: "rgba(255,255,255,0.035)",
  },
  scrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "65%",
  },
  content: {
    flex: 1,
    padding: 20,
    paddingBottom: 46,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  textBlock: {
    gap: 6,
  },
  subtitle: {
    opacity: 0.8,
    lineHeight: 19,
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius["2xl"],
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  ctaPressed: {
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  dots: {
    position: "absolute",
    bottom: 16,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.onPrimary,
  },
  dotActive: {
    width: 20,
    opacity: 1,
  },
  dotIdle: {
    width: 6,
    opacity: 0.4,
  },
});
