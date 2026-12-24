import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import Loading from "@/components/Feedback/Loading/Loading";
import { MainLayout, PageBody } from "@/components/Layout";
import { DetailRows } from "@/components/Patterns/ItemDetail";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import type { Tone } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import { formatPrice } from "@/utils/formatPrice";
import { useLocalSearchParams } from "expo-router";
import { CheckCircle, Clock, House, Package, RotateCw, XCircle, type LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import usePaymentResult, { type PaymentOutcome } from "../hooks/usePaymentResult";
import { NAMESPACE } from "../i18n";

const LOOK: Record<PaymentOutcome, { icon: LucideIcon; tone: Tone }> = {
  PAID: { icon: CheckCircle, tone: "sage" },
  PENDING: { icon: Clock, tone: "amber" },
  FAILED: { icon: XCircle, tone: "red" },
  UNKNOWN: { icon: Package, tone: "gray" },
};

/** What came of paying an order, or an accepted quote (`kind=quote`). */
export default function OrderConfirmationScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { replace, goToTab } = useAppRouter();
  const { paymentId, orderId, group, kind } = useLocalSearchParams<{
    paymentId?: string;
    orderId?: string;
    /** The part of the cart being paid, dropped from it once paid. */
    group?: string;
    kind?: string;
  }>();
  const { payment, outcome, loading, isChecking, checkAgain } = usePaymentResult(paymentId, group);

  const isQuote = kind === "quote" || Boolean(payment?.quotationId);
  const number = isQuote ? payment?.quotationId : (orderId ?? payment?.orderId);
  const rows = [
    ...(number
      ? [
          {
            label: t(isQuote ? "confirmation.quoteNumber" : "confirmation.orderNumber"),
            value: `#${number}`,
          },
        ]
      : []),
    ...(payment ? [{ label: t("confirmation.amount"), value: formatPrice(payment.amount) }] : []),
  ];

  return (
    <MainLayout>
      <PageBody className="justify-center">
        {loading ? (
          <Loading />
        ) : (
          <EmptyState
            {...LOOK[outcome]}
            title={t(`confirmation.title.${outcome}`)}
            description={t(`confirmation.${isQuote ? "quote" : "order"}.${outcome}`, {
              orderId: number,
              quotationId: number,
            })}
            className="px-4 py-4"
          />
        )}
        {rows.length > 0 ? (
          <SectionCard>
            <DetailRows rows={rows} />
          </SectionCard>
        ) : null}
        {outcome === "PENDING" && !loading ? (
          <MainButton
            text={t("confirmation.checkAgain")}
            leftIcon={RotateCw}
            loading={isChecking}
            size="lg"
            fullWidth
            onPress={checkAgain}
          />
        ) : null}
        <MainButton
          text={t(isQuote ? "confirmation.viewQuotes" : "confirmation.viewOrders")}
          leftIcon={Package}
          variant={outcome === "PENDING" ? "outline" : undefined}
          size="lg"
          fullWidth
          onPress={() => replace(isQuote ? "/(profile)/quotes" : "/(profile)/order-history")}
        />
        <MainButton
          text={tCommon("common.goHome")}
          leftIcon={House}
          variant="outline"
          size="lg"
          fullWidth
          onPress={() => goToTab()}
        />
      </PageBody>
    </MainLayout>
  );
}
