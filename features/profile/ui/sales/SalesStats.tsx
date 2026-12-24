import FigureRow from "@/components/Patterns/FigureRow/FigureRow";
import { formatPrice } from "@/utils/formatPrice";
import { formatNumber } from "@/utils/formatters";
import { useTranslation } from "react-i18next";
import type useSales from "../../hooks/useSales";
import { NAMESPACE } from "../../i18n";

type SalesStatsProps = NonNullable<ReturnType<typeof useSales>["stats"]>;

/** This month's figures. */
export default function SalesStats({ revenue, paidOrders, toDeliver }: SalesStatsProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <FigureRow
      figures={[
        { label: t("sales.stats.revenue"), value: formatPrice(revenue) },
        { label: t("sales.stats.paidOrders"), value: formatNumber(paidOrders) },
        { label: t("sales.stats.toDeliver"), value: formatNumber(toDeliver) },
      ]}
    />
  );
}
