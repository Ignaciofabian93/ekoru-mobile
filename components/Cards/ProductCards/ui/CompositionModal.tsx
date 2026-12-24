import Modal from "@/components/Overlays/Modal/Modal";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import type { CompositionRow } from "@/utils/impact";
import { Info } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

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
      <Text size="sm" color="secondary" numberOfLines={2} className="mb-4">
        {productName}
      </Text>
      <View className="flex flex-col gap-3.5">
        {rows.map(({ key, label, percentage }) => (
          <View
            key={key}
            className="flex flex-col gap-1.5"
            accessible
            accessibilityLabel={`${label}, ${percentage}%`}
          >
            <View className="flex flex-row items-baseline justify-between gap-3">
              <Text size="sm" weight="semibold" numberOfLines={1} className="shrink">
                {label}
              </Text>
              <Text size="sm" weight="bold" color="primaryDark">
                {percentage}%
              </Text>
            </View>
            <View className="h-1.5 overflow-hidden rounded-full bg-slate-200">
              <View className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
            </View>
          </View>
        ))}
      </View>
      <View className="mt-5 flex flex-row items-start gap-2 rounded-md bg-background-secondary p-3">
        <View className="pt-px">
          <Info size={14} strokeWidth={2} color={colors.foregroundSecondary} />
        </View>
        <Text size="xs" color="secondary" className="flex-1 leading-4">
          {t("impact.compositionDisclaimer")}
        </Text>
      </View>
    </Modal>
  );
}
