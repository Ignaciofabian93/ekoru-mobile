import RecordCard, { RecordField } from "@/components/Cards/RecordCard/RecordCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import useConfirm from "@/hooks/useConfirm";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { getSellerName } from "@/utils/seller";
import { PackageCheck } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../../i18n";
import { lineName, orderStage, STAGE_TONE } from "../../utils/orders";
import { nextMove, type SaleMove, type SaleOrder } from "../../utils/sales";
import SaleDetails from "./SaleDetails";
import ShipForm from "./ShipForm";

interface SaleCardProps {
  order: SaleOrder;
  busy: boolean;
  onMove: (stage: SaleMove, tracking?: string) => Promise<boolean>;
}

export default function SaleCard({ order, busy, onMove }: SaleCardProps) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const confirm = useConfirm();
  const [isOpen, setOpen] = useState(false);
  const stage = orderStage(order);
  const move = nextMove(order);
  const receivedOn = t("sales.receivedOn", { date: formatDate(order.createdAt, i18n.language) });

  const deliver = async () => {
    const isDelivered = await confirm({
      title: t("sales.deliver.title"),
      message: t("sales.deliver.description"),
      confirmLabel: t("sales.deliver.confirm"),
    });
    if (isDelivered) await onMove("DELIVERED");
  };

  return (
    <RecordCard
      title={t("sales.order", { id: order.id })}
      status={{ label: t(`sales.stage.${stage}`), tone: STAGE_TONE[stage] }}
    >
      <Text size="sm" color="secondary">
        {[receivedOn, getSellerName(order.buyer)].filter(Boolean).join(" · ")}
      </Text>
      {order.orderItems?.map((line) => (
        <Text key={line.id} size="sm" weight="medium" numberOfLines={1}>
          {`${line.quantity} × ${lineName(line) ?? t("sales.unavailableItem")}`}
        </Text>
      ))}
      <RecordField label={t("sales.tracking")} value={order.shippingStatus?.trackingInfo} />
      <TextLink
        label={t(isOpen ? "sales.hideDetails" : "sales.viewDetails")}
        onPress={() => setOpen((prev) => !prev)}
      />
      {isOpen ? <SaleDetails order={order} /> : null}

      <View className="flex flex-row items-center justify-between border-t border-border-light pt-2.5">
        <Text size="sm" color="secondary">
          {t(`sales.method.${order.shippingMethod}`, order.shippingMethod)}
        </Text>
        <Text weight="bold" color="primary">
          {formatPrice(order.total)}
        </Text>
      </View>

      {move === "SHIPPED" ? (
        <ShipForm busy={busy} onShip={(tracking) => onMove("SHIPPED", tracking)} />
      ) : null}
      {move === "DELIVERED" ? (
        <MainButton
          text={t("sales.actions.deliver")}
          leftIcon={PackageCheck}
          disabled={busy}
          onPress={() => void deliver()}
          fullWidth
        />
      ) : null}
    </RecordCard>
  );
}
