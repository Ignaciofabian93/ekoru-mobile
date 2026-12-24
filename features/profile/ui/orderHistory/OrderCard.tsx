import RecordCard, { RecordActions, RecordField } from "@/components/Cards/RecordCard/RecordCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import ReviewButton from "@/features/reviews/ui/ReviewButton";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { CreditCard } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { lineName, orderStage, STAGE_TONE, type BuyerOrder } from "../../utils/orders";
import { NAMESPACE } from "./i18n";

interface OrderCardProps {
  order: BuyerOrder;
  onPay: () => void;
  isPaying: boolean;
  /** Another order's payment is starting. */
  isPayDisabled: boolean;
}

export default function OrderCard({ order, onPay, isPaying, isPayDisabled }: OrderCardProps) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const stage = orderStage(order);
  const lines = order.orderItems ?? [];
  const units = lines.reduce((sum, line) => sum + line.quantity, 0);
  const names = lines.map(lineName).filter((name) => name !== null);
  const rest = names.length - 2;
  const products = lines.flatMap(({ storeProduct }) => storeProduct ?? []);

  return (
    <RecordCard
      title={t("order", { id: order.id })}
      status={{ label: t(`stage.${stage}`), tone: STAGE_TONE[stage] }}
    >
      {names.length > 0 ? (
        <Text size="sm" weight="medium" numberOfLines={2}>
          {names.slice(0, 2).join(", ")}
          {rest > 0 ? ` ${t("moreItems", { count: rest })}` : ""}
        </Text>
      ) : null}
      <Text size="sm" color="secondary">
        {`${formatDate(order.createdAt, i18n.language)} · ${t("item", { count: units })}`}
      </Text>
      {stage === "SHIPPED" ? (
        <RecordField label={t("tracking")} value={order.shippingStatus?.trackingInfo} />
      ) : null}

      <View className="flex flex-row justify-between border-t border-border-light pt-2.5">
        <Text size="sm" color="secondary">
          {t("total")}
        </Text>
        <Text weight="bold" color="primary">
          {formatPrice(order.total)}
        </Text>
      </View>

      {stage === "DELIVERED" && products.length > 0 ? (
        <RecordActions>
          {products.map(({ id, name }) => (
            <ReviewButton key={id} kind="STORE_PRODUCT" id={id} name={name} showName={products.length > 1} />
          ))}
        </RecordActions>
      ) : null}

      {stage === "PENDING_PAYMENT" ? (
        <>
          <MainButton
            text={t("pay", { amount: formatPrice(order.total) })}
            leftIcon={CreditCard}
            loading={isPaying}
            disabled={isPayDisabled}
            onPress={onPay}
            fullWidth
          />
          <Text size="sm" color="secondary">
            {t("payHint")}
          </Text>
        </>
      ) : null}
    </RecordCard>
  );
}
