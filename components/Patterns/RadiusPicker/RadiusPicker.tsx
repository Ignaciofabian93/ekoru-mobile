import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors, fontFamily, fontSize, spacing } from "@/design/tokens";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

export interface RadiusPickerProps<T extends number> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label: string;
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
    <View style={styles.col} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text size="base" color="default" weight="semibold" importantForAccessibility="no">
        {label}:
      </Text>
      <View style={styles.options}>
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
              <Text style={[checked ? styles.chipTextChecked : styles.chipText]}>{formatOption(option)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: spacing[2],
    paddingHorizontal: spacing[2],
  },
  options: {
    flexDirection: "row",
    gap: spacing[2],
    flex: 1,
  },
  chip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
    borderWidth: 1,
    overflow: "hidden",
    borderColor: colors.borderStrong,
  },
  chipIdle: {
    backgroundColor: colors.surface,
  },
  chipChecked: {
    color: colors.white,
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
    fontSize: fontSize.sm,
    fontFamily: fontFamily.semibold,
    color: colors.onPrimary,
  },
});
