import { NAMESPACE } from "@/components/Navigation/i18n";
import { ComingSoonChip } from "@/components/Primitives/Chip/ComingSoonChip";
import { Text } from "@/components/Primitives/Text/Text";
import { FEATURES, type FeatureKey } from "@/constants/features";
import { borderRadius, colors } from "@/design/tokens";
import { useRouter, useSegments } from "expo-router";
import {
  Newspaper,
  Package,
  ScanBarcode,
  Store,
  UsersRound,
  type LucideIcon,
} from "lucide-react-native";
import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";

type SectionKey = "marketplace" | "stores" | "services" | "community" | "blog";

type Item = {
  key: SectionKey;
  segment: string;
  icon: LucideIcon;
  /** The switch the section sits behind; shown inert while it is off. */
  feature?: FeatureKey;
};

// Same order and icons as the web app's `Navigation/Subheader.tsx`.
const ITEMS: Item[] = [
  { key: "marketplace", segment: "(marketplace)", icon: Package },
  { key: "stores", segment: "(stores)", icon: Store },
  { key: "services", segment: "(services)", icon: ScanBarcode },
  { key: "community", segment: "(community)", icon: UsersRound, feature: "community" },
  { key: "blog", segment: "(blog)", icon: Newspaper, feature: "blog" },
];

/**
 * The row of site sections under the header — the web subheader's pills:
 * white at rest, a cyan wash with cyan-dark text for the section you're in.
 */
export default function SubHeader() {
  const router = useRouter();
  const segments = useSegments();
  const activeSegment = segments[0] as string | undefined;
  const { t } = useTranslation(NAMESPACE);

  const scrollViewRef = useRef<ScrollView>(null);
  const scrollViewWidth = useRef(0);
  const itemLayouts = useRef<Record<number, { x: number; width: number }>>({});

  const scrollToIndex = (index: number) => {
    const layout = itemLayouts.current[index];
    if (!layout || !scrollViewWidth.current) return;
    const x = layout.x - (scrollViewWidth.current - layout.width) / 2;
    scrollViewRef.current?.scrollTo({ x: Math.max(0, x), animated: true });
  };

  // Handles navigation between already-mounted sections
  useEffect(() => {
    const activeIndex = ITEMS.findIndex((item) => item.segment === activeSegment);
    if (activeIndex !== -1) scrollToIndex(activeIndex);
  }, [activeSegment]);

  return (
    <View
      style={styles.wrapper}
      onLayout={(e) => {
        scrollViewWidth.current = e.nativeEvent.layout.width;
      }}
    >
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {ITEMS.map((item, index) => {
          const isActive = activeSegment === item.segment;
          const available = !item.feature || FEATURES[item.feature].available;
          const Icon = item.icon;
          const label = t(`sections.${item.key}`);
          const tone = isActive ? colors.navActiveText : colors.foregroundSecondary;

          const content = (
            <View style={styles.itemInner}>
              <Icon size={16} color={tone} strokeWidth={2} />
              <Text
                size="sm"
                weight={isActive ? "semibold" : "normal"}
                style={{ color: tone }}
                numberOfLines={1}
              >
                {label}
              </Text>
            </View>
          );

          // A switched-off section keeps its place in the row but leads nowhere.
          if (!available) {
            return (
              <View
                key={item.segment}
                accessibilityState={{ disabled: true }}
                style={[styles.item, styles.itemDisabled]}
              >
                {content}
                <ComingSoonChip label={t("soon")} />
              </View>
            );
          }

          return (
            <Pressable
              key={item.segment}
              onLayout={(e) => {
                itemLayouts.current[index] = {
                  x: e.nativeEvent.layout.x,
                  width: e.nativeEvent.layout.width,
                };
                // Handles fresh mount: useEffect already fired but layouts weren't ready yet
                if (isActive) scrollToIndex(index);
              }}
              onPress={() => router.push(`/${item.segment}` as Parameters<typeof router.push>[0])}
              accessibilityRole="link"
              accessibilityState={{ selected: isActive }}
              style={({ pressed }) => [
                styles.item,
                isActive && styles.itemActive,
                pressed && !isActive && styles.itemPressed,
              ]}
            >
              {content}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 12,
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius["2xl"],
    backgroundColor: colors.surface,
  },
  itemActive: {
    backgroundColor: colors.navActiveBg,
  },
  itemPressed: {
    backgroundColor: colors.backgroundTertiary,
  },
  itemDisabled: {
    opacity: 0.6,
  },
  itemInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
});
