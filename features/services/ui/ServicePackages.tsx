import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { formatPrice } from "@/utils/formatPrice";
import { Package } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { ServicePackage } from "../hooks/useService";
import { NAMESPACE } from "../i18n";

/** The provider's bundles that include this service. */
export default function ServicePackages({ packages }: { packages: ServicePackage[] }) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <View className="flex flex-col gap-3">
      <Title level="h2" size="h6" weight="semibold" className="mx-1">
        {t("detail.packages.title")}
      </Title>
      {packages.map(({ id, name, description, totalPrice, discountPercentage, validityDays, items }) => (
        <SectionCard key={id} title={name} icon={Package} className="gap-3">
          {description ? (
            <Text size="sm" color="secondary" className="leading-5">
              {description}
            </Text>
          ) : null}
          <View className="flex flex-col gap-1">
            {items.map((item) => (
              <Text key={item.id} size="sm">
                {`· ${item.serviceName ?? t("detail.packages.unnamedItem")}${item.quantity > 1 ? ` ×${item.quantity}` : ""}`}
              </Text>
            ))}
          </View>
          <View className="flex flex-row flex-wrap items-center gap-2">
            <Text size="lg" weight="bold" color="primary">
              {formatPrice(totalPrice)}
            </Text>
            {discountPercentage ? <Badge label={`-${discountPercentage}%`} tone="amber" /> : null}
            {validityDays ? (
              <Text size="xs" color="tertiary">
                {t("detail.packages.validity", { count: validityDays })}
              </Text>
            ) : null}
          </View>
        </SectionCard>
      ))}
    </View>
  );
}
