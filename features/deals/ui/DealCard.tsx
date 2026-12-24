import RecordCard, { RecordField } from "@/components/Cards/RecordCard/RecordCard";
import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import ContactButton from "@/features/chat/ui/ContactButton";
import useAppRouter from "@/hooks/useAppRouter";
import { useCurrentSellerId } from "@/store/useAuthStore";
import { formatPrice } from "@/utils/formatPrice";
import { getSellerName } from "@/utils/seller";
import { useTranslation } from "react-i18next";
import type useDealActions from "../hooks/useDealActions";
import { NAMESPACE } from "../i18n";
import type { Deal, DealPerspective } from "../types";
import { DEAL_TONE, dealCash, isOpenDeal } from "../utils";
import DealConfirmation from "./DealConfirmation";
import DealProductRow from "./DealProductRow";

interface DealCardProps {
  deal: Deal;
  perspective: DealPerspective;
  actions: ReturnType<typeof useDealActions>;
}

export default function DealCard({ deal, perspective, actions }: DealCardProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const cash = dealCash(deal, useCurrentSellerId());
  const isBuyer = perspective === "buyer";
  const isBusy = actions.busyId === deal.id;
  const iConfirmed = Boolean(isBuyer ? deal.buyerConfirmedAt : deal.sellerConfirmedAt);
  const products = [deal.product, deal.requestedProduct, deal.offeredProduct];
  const other = isBuyer ? deal.seller : deal.buyer;
  /** The seller's: a chat is always about the item of whoever sells. */
  const item = deal.product ?? deal.requestedProduct;

  return (
    <RecordCard
      title={t(deal.type === "SALE" ? "sale" : "exchange")}
      status={{ label: t(`status${deal.status}`), tone: DEAL_TONE[deal.status] }}
    >
      {products.map((product, index) => (product ? <DealProductRow key={index} product={product} /> : null))}

      <RecordField label={t(isBuyer ? "party.seller" : "party.buyer")} value={getSellerName(other)} />
      <RecordField label={t(isBuyer ? "messageYours" : "messageFrom")} value={deal.message} />
      <RecordField label={t("reason")} value={deal.disputeReason ?? deal.cancelReason} />
      {cash ? (
        <Text size="sm" weight="medium" color={cash.isSettled ? "success" : "secondary"}>
          {cash.isSettled
            ? t("cashSettled")
            : t(cash.iPay ? "cashYouBring" : "cashTheyBring", { amount: formatPrice(cash.amount) })}
        </Text>
      ) : null}

      {deal.status === "PROPOSED" && !isBuyer ? (
        <ButtonRow>
          <MainButton
            size="sm"
            variant="outline"
            text={t("decline")}
            disabled={isBusy}
            onPress={() => void actions.declineDeal(deal.id)}
            fullWidth
          />
          <MainButton
            size="sm"
            text={t("accept")}
            loading={isBusy}
            onPress={() => void actions.acceptDeal(deal.id)}
            fullWidth
          />
        </ButtonRow>
      ) : null}
      {deal.status === "PROPOSED" && isBuyer ? (
        <>
          <Text size="sm" color="tertiary">
            {t("waitingSeller")}
          </Text>
          <MainButton
            size="sm"
            variant="outline"
            text={t("cancel")}
            loading={isBusy}
            onPress={() => void actions.cancelDeal(deal.id)}
          />
        </>
      ) : null}
      {deal.status === "ACCEPTED" && iConfirmed ? (
        <Text size="sm" color="tertiary">
          {t("awaitingOther")}
        </Text>
      ) : null}
      {deal.status === "ACCEPTED" && !iConfirmed ? (
        <DealConfirmation
          deal={deal}
          perspective={perspective}
          cash={cash}
          busy={isBusy}
          onConfirm={(photoUri, settled) => void actions.confirmDeal(deal.id, photoUri, settled)}
        />
      ) : null}
      {deal.status === "DISPUTED" ? (
        <Text size="sm" color="tertiary">
          {t("underReview")}
        </Text>
      ) : null}
      {deal.status === "COMPLETED" && deal.myPoints ? (
        <Text size="sm" weight="medium" color="success">
          {t("pointsEarned", { points: deal.myPoints })}
        </Text>
      ) : null}

      {isOpenDeal(deal) && item && other ? (
        <ContactButton itemType="PRODUCT" itemId={item.id} counterpartId={other.id} />
      ) : null}
      {deal.status === "ACCEPTED" ? (
        <MainButton
          size="sm"
          variant="ghost"
          text={t("problem.open")}
          disabled={isBusy}
          onPress={() => navigate({ pathname: "/(deals)/problem", params: { id: deal.id } })}
        />
      ) : null}
    </RecordCard>
  );
}
