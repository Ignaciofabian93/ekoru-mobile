import Modal from "@/components/Overlays/Modal/Modal";
import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors } from "@/design/tokens";
import { Info } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { NAMESPACE } from "../i18n";

export interface CompositionRow {
  key: string;
  label: string;
  percentage: number;
}

interface CompositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  rows: CompositionRow[];
}

export default function CompositionModal({ isOpen, onClose, productName, rows }: CompositionModalProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("impact.composition")} size="sm">
      <Text size="sm" color="secondary" numberOfLines={2} style={styles.product}>
        {productName}
      </Text>
      <View style={styles.list}>
        {rows.map((row) => (
          <View
            key={row.key}
            style={styles.row}
            accessible
            accessibilityLabel={`${row.label}, ${row.percentage}%`}
          >
            <View style={styles.rowHeader}>
              <Text size="sm" weight="semibold" numberOfLines={1} style={styles.label}>
                {row.label}
              </Text>
              <Text size="sm" weight="bold" color="primaryDark">{`${row.percentage}%`}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${row.percentage}%` }]} />
            </View>
          </View>
        ))}
      </View>
      <View style={styles.disclaimer}>
        <Info size={14} strokeWidth={2} color={colors.foregroundSecondary} style={styles.disclaimerIcon} />
        <Text size="xs" color="secondary" style={styles.disclaimerText}>
          {t("impact.compositionDisclaimer")}
        </Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  product: {
    marginBottom: 16,
  },
  list: {
    gap: 14,
  },
  row: {
    gap: 6,
  },
  rowHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  label: {
    flexShrink: 1,
  },
  track: {
    height: 6,
    borderRadius: borderRadius.full,
    overflow: "hidden",
    backgroundColor: colors.cardDivider,
  },
  fill: {
    height: "100%",
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
  },
  disclaimer: {
    marginTop: 20,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderRadius: borderRadius.md,
    backgroundColor: colors.backgroundSecondary,
  },
  disclaimerIcon: {
    marginTop: 1,
  },
  disclaimerText: {
    flex: 1,
    lineHeight: 16,
  },
});
