import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import Notice from "@/components/Feedback/Notice/Notice";
import { HorizontalScroll, MainLayout, PageBody } from "@/components/Layout";
import { PAGE_PADDING } from "@/components/Layout/settings";
import FigureRow from "@/components/Patterns/FigureRow/FigureRow";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import Chip from "@/components/Primitives/Chip/Chip";
import useAppRouter from "@/hooks/useAppRouter";
import { useHasSellerType } from "@/store/useAuthStore";
import { formatNumber } from "@/utils/formatters";
import { Info, Sprout } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useImpactYear from "../hooks/useImpactYear";
import CategoryBreakdown from "../ui/environmentalImpact/CategoryBreakdown";
import Equivalents from "../ui/environmentalImpact/Equivalents";
import { NAMESPACE } from "../ui/environmentalImpact/i18n";
import ImpactTotals from "../ui/environmentalImpact/ImpactTotals";
import MonthlyTrend from "../ui/environmentalImpact/MonthlyTrend";
import TopItems from "../ui/environmentalImpact/TopItems";
import { METRIC_NAMES, METRICS, type ImpactMonth, type ImpactYear, type Metric } from "../utils/impact";

/** A year with something recorded. */
function YearSummary({ impact, months }: { impact: ImpactYear; months?: ImpactMonth[] }) {
  const { t } = useTranslation(NAMESPACE);
  const [metric, setMetric] = useState<Metric>("co2");

  return (
    <>
      <ImpactTotals impact={impact} />
      <FigureRow
        figures={[
          { label: t("figures.items"), value: formatNumber(impact.totalItems) },
          { label: t("figures.sales"), value: formatNumber(impact.salesCount) },
          { label: t("figures.exchanges"), value: formatNumber(impact.exchangesCount) },
        ]}
      />
      <Equivalents impact={impact} />
      <SegmentedTabs
        options={METRIC_NAMES.map((name) => ({ value: name, label: t(`metrics.${name}`) }))}
        value={metric}
        onChange={setMetric}
        tone={METRICS[metric].tone}
      />
      {months ? <MonthlyTrend months={months} metric={metric} /> : null}
      <CategoryBreakdown categories={impact.byCategory} metric={metric} />
      <TopItems items={impact.topItems} />
      <Notice icon={Info} title={t("howCalculated")} description={t("calculationExplanation")} />
    </>
  );
}

export default function EnvironmentalImpactScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const isBusiness = useHasSellerType("STARTUP", "COMPANY");
  const { year, setYear, years, impact, months, loading, error, refetch } = useImpactYear();

  return (
    <MainLayout>
      <GradientHeader icon={Sprout} tone="coral" title={t("header.title")} subtitle={t("header.subtitle")} />
      <PageBody>
        {years.length > 1 ? (
          <HorizontalScroll gutter={PAGE_PADDING}>
            {years.map((option) => (
              <Chip
                key={option}
                role="radio"
                label={String(option)}
                selected={option === year}
                onPress={() => setYear(option)}
              />
            ))}
          </HorizontalScroll>
        ) : null}
        {impact && impact.totalItems > 0 ? (
          <YearSummary key={year} impact={impact} months={months} />
        ) : (
          <ListPlaceholder
            loading={loading}
            error={error}
            errorTitle={t("loadError")}
            onRetry={refetch}
            empty={{
              icon: Sprout,
              title: t("empty.title", { year }),
              // Only second-hand items are measured so far, and businesses sell new ones.
              description: t(isBusiness ? "empty.business" : "empty.description"),
              action: isBusiness
                ? undefined
                : { label: t("empty.browse"), onPress: () => navigate("/(marketplace)") },
            }}
          />
        )}
      </PageBody>
    </MainLayout>
  );
}
