import { colors, fontFamily, fontSize } from "@/design/tokens";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { Text } from "@/components/Primitives/Text/Text";

/**
 * A top-level drawer link — the web drawer's row: a bare icon, the label, and a
 * trailing chevron as the affordance.
 */
export default function MenuRow({
  icon: Icon,
  label,
  onPress,
  hasBorder,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  hasBorder: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.menuItem, hasBorder && styles.menuItemBorder, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="link"
    >
      <View style={styles.iconWrap}>
        <Icon size={20} strokeWidth={1.75} color={colors.foregroundSecondary} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      <ChevronRight size={16} strokeWidth={2} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 12,
  },
  menuItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  pressed: {
    backgroundColor: colors.surfaceHover,
  },
  iconWrap: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    fontSize: fontSize.sm,
    fontFamily: fontFamily.medium,
    color: colors.foreground,
  },
});
