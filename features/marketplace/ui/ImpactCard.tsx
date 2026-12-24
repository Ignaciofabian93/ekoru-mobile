import { DetailRows } from "@/components/Patterns/ItemDetail";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import type { Tone } from "@/design/tokens";
import { formatNumber } from "@/utils/formatters";
import { compositionRows } from "@/utils/impact";
import { Droplets, Leaf, type LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { EnvironmentalImpact } from "../types";

interface SavingProps {
  icon: LucideIcon;
  tone: Tone;
  value: string;
  label: string;
}

const Saving = ({ icon, tone, value, label }: SavingProps) => (
  <View className="flex flex-1 flex-row items-center gap-3">
    <IconTile icon={icon} tone={tone} />
    <View className="flex flex-1 flex-col">
      <Text size="lg" weight="bold">
        {value}
      </Text>
      <Text size="sm" color="secondary">
        {label}
      </Text>
    </View>
  </View>
);

/** What buying a used product saves, and what it is made of. */
export default function ImpactCard({ impact }: { impact: EnvironmentalImpact }) {
  const { t } = useTranslation(NAMESPACE);
  const materials = compositionRows(impact.materialBreakdown);

  return (
    <SectionCard title={t("product.impact")}>
      <Text size="sm" color="secondary">
        {t("product.impactSubtitle")}
      </Text>
      <View className="flex flex-row gap-3">
        <Saving
          icon={Leaf}
          tone="emerald"
          value={`${formatNumber(impact.totalCo2SavingsKG)} kg`}
          label={t("product.co2")}
        />
        <Saving
          icon={Droplets}
          tone="sky"
          value={`${formatNumber(impact.totalWaterSavingsLT)} L`}
          label={t("product.water")}
        />
      </View>
      {materials.length > 0 ? (
        <View className="flex flex-col gap-1">
          <Text weight="semibold">{t("product.materials")}</Text>
          <DetailRows rows={materials.map(({ label, percentage }) => ({ label, value: `${percentage}%` }))} />
        </View>
      ) : null}
    </SectionCard>
  );
}
