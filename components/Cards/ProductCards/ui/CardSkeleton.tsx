import { Skeleton } from "@/components/Primitives/Skeleton/Skeleton";
import { borderRadius, colors } from "@/design/tokens";
import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { CARD_WIDTH } from "../constants/settings";
import { cardStyles } from "../styles";

export default function CardSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[cardStyles.face, { width: CARD_WIDTH }, style]}>
      <View style={cardStyles.clip}>
        <View style={styles.media}>
          <Skeleton height={null} radius={borderRadius.xl} style={styles.square} />
        </View>
        <View style={styles.body}>
          <View style={styles.priceRow}>
            <Skeleton width="50%" height={20} />
          </View>
          <View style={styles.name}>
            <Skeleton height={12} />
            <Skeleton width="66%" height={12} />
          </View>
        </View>
        <View style={styles.footer}>
          <Skeleton width="40%" height={14} />
        </View>
      </View>
    </View>
  );
}

// Mirrors FrontSide's `mediaWrap`, `body`, `priceRow`, `name` and `footer`.
const styles = StyleSheet.create({
  media: {
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  square: {
    aspectRatio: 1,
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 4,
  },
  priceRow: {
    minHeight: 28,
    justifyContent: "center",
  },
  name: {
    minHeight: 34,
    justifyContent: "center",
    gap: 6,
  },
  footer: {
    marginHorizontal: 12,
    marginTop: 4,
    minHeight: 40,
    paddingVertical: 4,
    alignItems: "flex-end",
    justifyContent: "center",
    borderTopWidth: 1,
    borderTopColor: colors.cardBorderSoft,
  },
});
