import { RecordField } from "@/components/Cards/RecordCard/RecordCard";
import { useTranslation } from "react-i18next";
import usePlaceNames from "../../hooks/usePlaceNames";
import { NAMESPACE } from "../../i18n";
import type { SaleAddress, SaleOrder } from "../../utils/sales";

/** Who bought and where it goes. */
export default function SaleDetails({ order }: { order: SaleOrder }) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <>
      <RecordField label={t("sales.details.email")} value={order.buyer?.email} />
      <RecordField label={t("sales.details.phone")} value={order.buyer?.phone} />
      {order.shippingAddress ? <AddressFields address={order.shippingAddress} /> : null}
    </>
  );
}

function AddressFields({ address }: { address: SaleAddress }) {
  const { t } = useTranslation(NAMESPACE);
  const places = usePlaceNames(address);

  return (
    <>
      <RecordField
        label={t("sales.details.recipient")}
        value={`${address.recipientName} · ${address.phone}`}
      />
      <RecordField label={t("sales.details.address")} value={[address.street, ...places].join(", ")} />
      <RecordField label={t("sales.details.reference")} value={address.reference} />
    </>
  );
}
