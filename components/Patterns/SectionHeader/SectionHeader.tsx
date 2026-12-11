import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors, fontFamily, fontSize } from "@/design/tokens";
import React from "react";
import { Pressable, StyleSheet, Text as RNText, View } from "react-native";

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  /** Trailing "see all" link, pushed to the far edge (only with `align="start"`). */
  action?: { label: string; onPress: () => void };
  /** `center` for full-width bands, `start` for card rails with an action. */
  align?: "start" | "center";
}

/**
 * The heading block a content section opens with — the web app's
 * `SectionHeader`: an h4-sized semibold title, a secondary subtitle under it,
 * and an underlined "see all" link at the far edge.
 */
export function SectionHeader({ title, subtitle, action, align = "start" }: SectionHeaderProps) {
  const centered = align === "center";

  return (
    <View style={[styles.row, centered && styles.rowCentered]}>
      <View style={[styles.heading, centered && styles.headingCentered]}>
        <Title level="h2" size="h4" weight="semibold" align={centered ? "center" : "left"}>
          {title}
        </Title>
        {subtitle ? (
          <Text size="base" color="secondary" align={centered ? "center" : "left"}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {action && !centered ? (
        <Pressable onPress={action.onPress} hitSlop={10} accessibilityRole="link" style={styles.action}>
          <RNText style={styles.actionText}>{action.label}</RNText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
  },
  rowCentered: {
    justifyContent: "center",
  },
  heading: {
    flex: 1,
    gap: 8,
  },
  headingCentered: {
    alignItems: "center",
  },
  action: {
    flexShrink: 0,
    paddingTop: 4,
  },
  actionText: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.semibold,
    color: colors.primary,
    textDecorationLine: "underline",
  },
});

export default SectionHeader;
