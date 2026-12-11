import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors, fontFamily, fontSize, spacing } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Pressable, StyleSheet, Text as RNText, View } from "react-native";

export interface RadiusPickerProps<T extends number> {
  /** The distances on offer, in the order shown. */
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** Shown before the chips, and the group's accessible name. */
  label: string;
  /** Each chip's text, e.g. `5 km`. */
  formatOption: (value: T) => string;
}

/**
 * How far a search reaches, as a row of chips — the web app's `RadiusPicker`:
 * the chosen distance in the primary gradient, the others outlined white.
 */
export function RadiusPicker<T extends number>({
  options,
  value,
  onChange,
  label,
  formatOption,
}: RadiusPickerProps<T>) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text size="sm" color="secondary" style={styles.label} importantForAccessibility="no">
        {label}
      </Text>
      {options.map((option) => {
        const checked = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            hitSlop={4}
            style={[styles.chip, checked ? styles.chipChecked : styles.chipIdle]}
          >
            {checked && (
              <LinearGradient
                colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={[StyleSheet.absoluteFill, styles.chipFill]}
              />
            )}
            <RNText style={[styles.chipText, checked && styles.chipTextChecked]}>
              {formatOption(option)}
            </RNText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing[2],
  },
  label: {
    marginRight: spacing[1],
  },
  chip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
    borderWidth: 1,
    overflow: "hidden",
  },
  chipIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.borderLight,
  },
  chipChecked: {
    borderColor: colors.primary,
  },
  // The gradient carries the radius itself: Android doesn't reliably clip
  // children to it through overflow: hidden.
  chipFill: {
    borderRadius: borderRadius.full,
  },
  chipText: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.foregroundSecondary,
  },
  chipTextChecked: {
    fontFamily: fontFamily.semibold,
    color: colors.onPrimary,
  },
});
