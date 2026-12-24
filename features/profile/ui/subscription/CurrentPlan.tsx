import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors } from "@/design/tokens";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { BadgeCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { FREE_PLAN, PLAN_TONE, type Plan, type PlanTerm } from "../../utils/plans";
import { NAMESPACE } from "./i18n";

interface CurrentPlanProps {
  plan: Plan;
  /** What was paid for, unless it's no longer on sale. */
  term?: PlanTerm;
  endDate?: string | null;
}

export default function CurrentPlan({ plan, term, endDate }: CurrentPlanProps) {
  const { t, i18n } = useTranslation(NAMESPACE);

  return (
    <SoftGradient
      tone={PLAN_TONE[plan.key]}
      className="flex flex-row items-center justify-between gap-3 rounded-2xl p-5"
    >
      <View className="absolute -top-15 -right-10 size-45 rounded-full bg-white/10" />
      <View className="flex flex-1 flex-col gap-0.5">
        <Text size="sm" className="text-white/80">
          {t("currentPlan.title")}
        </Text>
        <Title level="h2" size="h4" weight="bold" color="white">
          {plan.label}
        </Title>
        {term ? (
          <Text size="sm" className="text-white/80">
            {`${formatPrice(term.price, term.currency)} / ${t("months", { count: term.months })}`}
          </Text>
        ) : null}
        {plan.key !== FREE_PLAN && endDate ? (
          <>
            <Text size="sm" weight="semibold" color="white" className="mt-1">
              {t("currentPlan.until", { date: formatDate(endDate, i18n.language, "long") })}
            </Text>
            <Text size="sm" className="text-white/80">
              {t("currentPlan.oneOff")}
            </Text>
          </>
        ) : null}
      </View>
      <View className="flex flex-row items-center gap-1.5 rounded-full bg-white/20 px-3 py-2">
        <BadgeCheck size={16} color={colors.white} strokeWidth={2} />
        <Text size="sm" weight="bold" color="white">
          {t("currentPlan.status")}
        </Text>
      </View>
    </SoftGradient>
  );
}
