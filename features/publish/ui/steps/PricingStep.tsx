import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import Input from "@/components/Primitives/Input/Input";
import { ArrowLeftRight, DollarSign } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import type { ProductValues, StepProps } from "../../types";
import NumberField from "../fields/NumberField";

export default function PricingStep({ values, errors, set }: StepProps<ProductValues>) {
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
          icon={ArrowLeftRight}
          title={t("form.isExchangeable")}
          description={t("form.isExchangeableHint")}
          value={values.isExchangeable}
          onChange={(isExchangeable) => set("isExchangeable", isExchangeable)}
        />
      </ListGroup>
      {values.isExchangeable ? (
        <Input
          label={t("form.interests")}
          placeholder={t("form.interestsPlaceholder")}
          hint={t("form.interestsHint")}
          value={values.interests}
          onChangeText={(interests) => set("interests", interests)}
          maxLength={300}
        />
      ) : null}
    </>
  );
}
