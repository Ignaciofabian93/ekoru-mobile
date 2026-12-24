import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { HorizontalScroll, MainLayout, PageBody } from "@/components/Layout";
import { PAGE_PADDING } from "@/components/Layout/settings";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import MainButton from "@/components/Primitives/Button/MainButton";
import Chip from "@/components/Primitives/Chip/Chip";
import { HAS_DELIVERY } from "@/constants/features";
import { Receipt } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useSales from "../hooks/useSales";
import { NAMESPACE } from "../i18n";
import SaleCard from "../ui/sales/SaleCard";
import SalesStats from "../ui/sales/SalesStats";
import { SALES_FILTERS, type SalesFilter } from "../utils/sales";

const FILTERS = (Object.keys(SALES_FILTERS) as SalesFilter[]).filter(
  (filter) => HAS_DELIVERY || filter !== "shipped",
);

export default function SalesScreen() {
  const { t } = useTranslation(NAMESPACE);
  const sales = useSales();

  return (
    <MainLayout refresh={{ refreshing: sales.refreshing, onRefresh: sales.refetch }}>
      <GradientHeader icon={Receipt} title={t("sales.title")} subtitle={t("sales.subtitle")} />
      <PageBody className="gap-3">
        {sales.stats ? <SalesStats {...sales.stats} /> : null}
        <HorizontalScroll gutter={PAGE_PADDING}>
          {FILTERS.map((filter) => (
            <Chip
              key={filter}
              role="radio"
              label={t(`sales.filter.${filter}`)}
              selected={sales.filter === filter}
              onPress={() => sales.changeFilter(filter)}
            />
          ))}
        </HorizontalScroll>
        {sales.orders.length === 0 ? (
          <ListPlaceholder
            loading={sales.loading}
            error={sales.error}
            errorTitle={t("sales.loadError")}
            onRetry={sales.refetch}
            empty={{
              icon: Receipt,
              title: t(sales.filter === "all" ? "sales.empty.title" : "sales.empty.filteredTitle"),
              description: sales.filter === "all" ? t("sales.empty.description") : undefined,
            }}
          />
        ) : null}
        {sales.orders.map((order) => (
          <SaleCard
            key={order.id}
            order={order}
            busy={sales.isMoving}
            onMove={(stage, tracking) => sales.moveTo(order.id, stage, tracking)}
          />
        ))}
        {sales.hasMore ? (
          <MainButton
            text={t("sales.showMore")}
            variant="ghost"
            onPress={sales.showMore}
            loading={sales.refreshing}
          />
        ) : null}
      </PageBody>
    </MainLayout>
  );
}
