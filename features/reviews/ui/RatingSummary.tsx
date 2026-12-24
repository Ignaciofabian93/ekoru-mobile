import { Text } from "@/components/Primitives/Text/Text";
import { formatNumber } from "@/utils/formatters";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import Stars from "./Stars";

interface RatingSummaryProps {
  average?: number | null;
  count?: number | null;
}

/** "★★★★☆ 4,2 · 12 reseñas", under a listing's name. */
export default function RatingSummary({ average, count }: RatingSummaryProps) {
  const { t } = useTranslation(NAMESPACE);

  if (!average) {
    return (
      <Text size="sm" color="secondary">
        {t("none")}
      </Text>
    );
  }
  return (
    <View className="flex flex-row items-center gap-1.5">
      <Stars value={average} />
      <Text size="sm" weight="medium">
        {formatNumber(average)}
      </Text>
      <Text size="sm" color="secondary">
        {t("count", { count: count ?? 0 })}
      </Text>
    </View>
  );
}
