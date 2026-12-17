import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors, fontFamily, fontSize, spacing } from "@/design/tokens";
import React from "react";
import { Pressable, Text as RNText, StyleSheet, View } from "react-native";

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

export function RadiusPicker<T extends number>({
  options,
  value,
  onChange,
  label,
  formatOption,
}: RadiusPickerProps<T>) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text size="base" color="default" style={styles.label} importantForAccessibility="no">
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
    marginTop: spacing[2],
  },
  label: {
    marginRight: spacing[2],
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
    color: colors.onPrimary,
    backgroundColor: colors.natureSageDark,
  },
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
