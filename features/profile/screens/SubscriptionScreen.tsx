import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import useAppRouter from "@/hooks/useAppRouter";
import { BadgeCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useSubscription from "../hooks/useSubscription";
import ConfirmPlanSheet from "../ui/subscription/ConfirmPlanSheet";
import CurrentPlan from "../ui/subscription/CurrentPlan";
import { NAMESPACE } from "../ui/subscription/i18n";
import PlanCard from "../ui/subscription/PlanCard";

export default function SubscriptionScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const subscription = useSubscription();
  const { offers, lengths, months, setMonths, myPlan, currentPlan, currentTerm } = subscription;

  return (
    <MainLayout>
      <GradientHeader
        icon={BadgeCheck}
        tone="ocean"
        title={t("header.title")}
        subtitle={t("header.subtitle")}
      />
      <PageBody>
        {offers.length === 0 ? (
          <ListPlaceholder
            loading={subscription.loading}
            error={subscription.error}
            onRetry={subscription.refetch}
            empty={{ icon: BadgeCheck, title: t("noPlansAvailable") }}
          />
        ) : (
          <>
            {currentPlan ? (
              <CurrentPlan plan={currentPlan} term={currentTerm} endDate={myPlan?.endDate} />
            ) : null}
            <View className="mt-3 flex flex-col gap-1">
              <Title level="h2" size="h5" weight="semibold">
                {t("availablePlans.title")}
              </Title>
              <Text size="sm" color="secondary" className="leading-5">
                {t("availablePlans.subtitle")}
              </Text>
            </View>
            {lengths.length > 1 ? (
              <SegmentedTabs
                options={lengths.map((count) => ({ value: String(count), label: t("months", { count }) }))}
                value={String(months)}
                onChange={(value) => setMonths(Number(value))}
              />
            ) : null}
            {offers.map((offer) => (
              <PlanCard
                key={offer.plan.key}
                offer={offer}
                isCurrent={offer.plan.key === currentPlan?.key}
                endDate={myPlan?.endDate}
                onSelect={() => subscription.select(offer)}
              />
            ))}
            <View className="flex flex-col gap-1">
              <Text size="sm" color="secondary" className="leading-5">
                {t("noRefunds")}
              </Text>
              <TextLink
                label={t("terms")}
                onPress={() => navigate("/(legal)/terms-and-policies")}
                underlined
              />
            </View>
          </>
        )}
      </PageBody>
      <ConfirmPlanSheet subscription={subscription} />
    </MainLayout>
  );
}
