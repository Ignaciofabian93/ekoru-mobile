import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors } from "@/design/tokens";
import { StyleSheet, View } from "react-native";

/**
 * Marks a section or menu row whose page hasn't shipped yet — the web app's
 * `ComingSoonChip` (`design/chip.ts`).
 */
export function ComingSoonChip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text size="xs" weight="medium">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});

export default ComingSoonChip;
