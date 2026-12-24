import { Text } from "@/components/Primitives/Text/Text";
import { formatPrice } from "@/utils/formatPrice";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { getSaving, type PlanTerm } from "../../utils/plans";
import { NAMESPACE } from "./i18n";

interface PlanPriceProps {
  term: PlanTerm;
  /** Every length of the same plan, to tell what a longer one saves. */
  terms: PlanTerm[];
}

/** "$30.000 / 12 meses", and what that comes to each month. */
export default function PlanPrice({ term, terms }: PlanPriceProps) {
  const { t } = useTranslation(NAMESPACE);
  const { price, months, currency } = term;
  const saving = getSaving(term, terms);

  return (
    <View className="flex flex-col gap-0.5">
      <Text size="lg" weight="bold" color="primary">
        {formatPrice(price, currency)}
        {price > 0 ? (
          <Text size="sm" color="tertiary">
            {` / ${t("months", { count: months })}`}
          </Text>
        ) : null}
      </Text>
      {price > 0 && months > 1 ? (
        <Text size="sm" color="secondary">
          {t("perMonth", { price: formatPrice(price / months, currency) })}
          {saving > 0 ? ` · ${t("saving", { percent: saving })}` : ""}
        </Text>
      ) : null}
    </View>
  );
}
