import Notice from "@/components/Feedback/Notice/Notice";
import BottomSheet from "@/components/Overlays/BottomSheet/BottomSheet";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { formatPrice } from "@/utils/formatPrice";
import { ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type useSubscription from "../../hooks/useSubscription";
import { NAMESPACE } from "./i18n";
import PlanHint from "./PlanHint";
import PlanPrice from "./PlanPrice";

interface ConfirmPlanSheetProps {
  subscription: ReturnType<typeof useSubscription>;
}

/** What is about to be paid, and that it isn't refunded nor renewed. */
export default function ConfirmPlanSheet({ subscription }: ConfirmPlanSheetProps) {
  const { t } = useTranslation(NAMESPACE);
  const { selected, myPlan, isConfirming, isPaying, cancel, pay } = subscription;

  if (!selected?.term) return null;
  const { plan, term, change } = selected;

  return (
    <BottomSheet
      isOpen={isConfirming}
      onClose={cancel}
      title={t("confirm.title")}
      footer={
        <MainButton
          text={t("confirm.pay", { price: formatPrice(term.price, term.currency) })}
          loading={isPaying}
          onPress={() => void pay(selected)}
          size="lg"
          fullWidth
        />
      }
    >
      <View className="flex flex-col gap-4">
        <View className="flex flex-col gap-1">
          <Title level="h3" size="h4" weight="bold">
            {plan.label}
          </Title>
          <PlanPrice term={term} terms={plan.terms} />
          <PlanHint change={change} endDate={myPlan?.endDate} />
        </View>
        <Notice icon={ShieldCheck} description={t("confirm.paymentNote")} />
        <Text size="sm" color="secondary" className="leading-5">
          {t("noRefunds")}
        </Text>
      </View>
    </BottomSheet>
  );
}
