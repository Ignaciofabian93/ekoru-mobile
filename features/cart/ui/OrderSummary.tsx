import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import { Text } from "@/components/Primitives/Text/Text";
import type { CartItem } from "@/store/useCartStore";
import type { ShippingMethod } from "@/types/checkout";
import { formatPrice } from "@/utils/formatPrice";
import { Package } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

const Line = ({ label, amount }: { label: string; amount: string }) => (
  <View className="flex flex-row items-center justify-between gap-3">
    <Text size="sm" color="secondary" numberOfLines={1} className="flex-1">
      {label}
    </Text>
    <Text size="sm" weight="medium">
      {amount}
    </Text>
  </View>
);

interface OrderSummaryProps {
  items: CartItem[];
  subtotal: number;
  /** How the buyer gets the order, once chosen. */
  methodId: ShippingMethod | null;
  shippingCost: number;
  total: number;
}

export default function OrderSummary({ items, subtotal, methodId, shippingCost, total }: OrderSummaryProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <SectionCard icon={Package} title={t("checkout.summary.title")}>
      <View className="flex flex-col gap-2">
        {items.map(({ productId, name, quantity, unitPrice }) => (
          <Line key={productId} label={`${name} ×${quantity}`} amount={formatPrice(unitPrice * quantity)} />
        ))}
      </View>
      <View className="flex flex-col gap-2 border-t border-slate-200 pt-4">
        <Line label={t("checkout.summary.subtotal")} amount={formatPrice(subtotal)} />
        {methodId ? (
          <Line
            label={t(`checkout.shipping.methods.${methodId}`)}
            amount={shippingCost > 0 ? formatPrice(shippingCost) : t("checkout.shipping.free")}
          />
        ) : null}
        <View className="mt-1 flex flex-row items-center justify-between">
          <Text weight="semibold">{t("checkout.summary.total")}</Text>
          <Text size="xl" weight="bold" color="primary">
            {formatPrice(total)}
          </Text>
        </View>
      </View>
    </SectionCard>
  );
}
