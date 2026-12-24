import FigureRow from "@/components/Patterns/FigureRow/FigureRow";
import { formatNumber } from "@/utils/formatters";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import { memberFor } from "../utils/sellerInfo";

interface SellerStatsProps {
  listings: number;
  categories: number;
  createdAt?: string | null;
}

export default function SellerStats({ listings, categories, createdAt }: SellerStatsProps) {
  const { t } = useTranslation(NAMESPACE);
  return (
    <FigureRow
      figures={[
        { label: t("stats.listings", { count: listings }), value: formatNumber(listings) },
        { label: t("stats.categories", { count: categories }), value: formatNumber(categories) },
        ...(createdAt ? [{ label: t("stats.memberFor"), value: memberFor(createdAt, t) }] : []),
      ]}
    />
  );
}
