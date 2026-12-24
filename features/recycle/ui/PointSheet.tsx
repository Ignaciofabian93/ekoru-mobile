import Badge from "@/components/Primitives/Badge/Badge";
import IconButton from "@/components/Primitives/Button/IconButton";
import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useBackHandler from "@/hooks/useBackHandler";
import { useIsFocused } from "expo-router";
import { Clock, Recycle, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { RecyclePoint } from "../types";

interface PointSheetProps {
  point: RecyclePoint;
  onClose: () => void;
}

/** The point tapped on the map, over its bottom edge. */
export default function PointSheet({ point, onClose }: PointSheetProps) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { name, operator, openingHours, materials } = point;
  useBackHandler(useIsFocused(), onClose);

  return (
    <View className="absolute inset-x-0 bottom-0 flex flex-col gap-3 rounded-t-3xl bg-surface p-4 pb-6 shadow-xl">
      <View className="flex flex-row items-center gap-3">
        <IconTile icon={Recycle} size="sm" />
        <View className="flex flex-1 flex-col">
          <Text weight="semibold" numberOfLines={2}>
            {name ?? t("point.fallbackName")}
          </Text>
          {operator ? (
            <Text size="sm" color="secondary">
              {operator}
            </Text>
          ) : null}
        </View>
        <IconButton icon={X} label={tCommon("common.close")} onPress={onClose} />
      </View>

      {openingHours ? (
        <View className="flex flex-row items-center gap-2">
          <Clock size={16} color={colors.foregroundSecondary} strokeWidth={2} />
          <Text size="sm" color="secondary" className="shrink">
            {openingHours}
          </Text>
        </View>
      ) : null}

      {materials.length > 0 ? (
        <View className="flex flex-row flex-wrap gap-1.5">
          {materials.map((material) => (
            <Badge key={material} size="medium" label={t(`materials.${material}`)} />
          ))}
        </View>
      ) : (
        <Text size="sm" color="tertiary">
          {t("point.noMaterials")}
        </Text>
      )}
    </View>
  );
}
