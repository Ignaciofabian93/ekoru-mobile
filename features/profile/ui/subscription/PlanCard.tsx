import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Badge from "@/components/Primitives/Badge/Badge";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { BadgeCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { PlanOffer } from "../../hooks/useSubscription";
import { PLAN_TONE } from "../../utils/plans";
import FeatureList from "./FeatureList";
import { NAMESPACE } from "./i18n";
import PlanHint from "./PlanHint";
import PlanPrice from "./PlanPrice";

interface PlanCardProps {
  offer: PlanOffer;
  isCurrent: boolean;
  /** When the current plan ends. */
  endDate?: string | null;
  onSelect: () => void;
}

export default function PlanCard({ offer, isCurrent, endDate, onSelect }: PlanCardProps) {
  const { t } = useTranslation(NAMESPACE);
  const { plan, term, change } = offer;

  return (
    <SectionCard icon={BadgeCheck} tone={PLAN_TONE[plan.key]} title={plan.label}>
      {isCurrent ? <Badge label={t("currentPlan.title")} tone={PLAN_TONE[plan.key]} size="medium" /> : null}
      {term ? (
        <PlanPrice term={term} terms={plan.terms} />
      ) : (
        <Text color="secondary">{t("unavailable")}</Text>
      )}
      {plan.features.length > 0 ? <FeatureList features={plan.features} /> : null}
      {term && change && change !== "wait" ? (
        <MainButton
          text={t(`action.${change}`, { months: t("months", { count: term.months }) })}
          variant="outline"
          onPress={onSelect}
          fullWidth
        />
      ) : null}
      <PlanHint change={change} endDate={endDate} />
    </SectionCard>
  );
}
