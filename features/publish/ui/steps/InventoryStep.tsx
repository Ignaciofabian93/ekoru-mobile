import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import { DollarSign, Tag } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import type { StepProps, StoreProductValues } from "../../types";
import NumberField from "../fields/NumberField";

export default function InventoryStep({ values, errors, set }: StepProps<StoreProductValues>) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <>
      <NumberField
        label={`${t("form.price")} (CLP) *`}
        placeholder={t("form.pricePlaceholder")}
        value={values.price}
        onChange={(price) => set("price", price)}
        leftIcon={DollarSign}
        errorMessage={errors.price}
      />
      <ListGroup>
        <SwitchRow
          icon={Tag}
          title={t("form.hasOffer")}
          description={t("form.hasOfferHint")}
          value={values.hasOffer}
          onChange={(hasOffer) => set("hasOffer", hasOffer)}
        />
      </ListGroup>
      {values.hasOffer ? (
        <NumberField
          label={`${t("form.offerPrice")} (CLP) *`}
          value={values.offerPrice}
          onChange={(offerPrice) => set("offerPrice", offerPrice)}
          leftIcon={DollarSign}
          errorMessage={errors.offerPrice}
        />
      ) : null}
      <NumberField
        label={`${t("form.stock")} *`}
        placeholder={t("form.stockPlaceholder")}
        value={values.stock}
        onChange={(stock) => set("stock", stock)}
        errorMessage={errors.stock}
      />
      <NumberField
        label={t("form.lowStockThreshold")}
        hint={t("form.lowStockThresholdHint")}
        value={values.lowStockThreshold}
        onChange={(threshold) => set("lowStockThreshold", threshold)}
      />
    </>
  );
}
