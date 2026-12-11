import { Skeleton } from "@/components/Primitives/Skeleton/Skeleton";
import { borderRadius, colors } from "@/design/tokens";
import React from "react";
import { StyleSheet, View } from "react-native";
import { cardStyles } from "./styles";

/** Placeholder in a product card's shape, shown while a rail loads. */
export default function CardSkeleton() {
  return (
    <View style={cardStyles.face}>
      <View style={cardStyles.clip}>
        <View style={styles.media}>
          <Skeleton height={null} radius={borderRadius.xl} style={styles.square} />
        </View>
        <View style={styles.body}>
          <Skeleton width="50%" height={22} />
          <Skeleton height={14} />
          <Skeleton width="66%" height={14} />
        </View>
        <View style={styles.footer}>
          <Skeleton width="40%" height={14} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  media: {
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  square: {
    aspectRatio: 1,
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  footer: {
    marginHorizontal: 12,
    minHeight: 40,
    alignItems: "flex-end",
    justifyContent: "center",
    borderTopWidth: 1,
    borderTopColor: colors.cardBorderSoft,
  },
});
