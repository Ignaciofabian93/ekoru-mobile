import { DEFAULT_PAYMENT_PROVIDER } from "@/features/cart/constants/shippingMethods";
import { openPaymentHandoff, paymentReturnUrl } from "@/features/cart/utils/paymentHandoff";
import { CREATE_MEMBERSHIP_PAYMENT } from "@/graphql/subscription/mutations";
import { BUSINESS_MEMBERSHIPS, PERSON_MEMBERSHIPS } from "@/graphql/subscription/queries";
import useApiLanguage from "@/hooks/useApiLanguage";
import { errorMessage } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { showError, showSuccess } from "@/lib/toast";
import { usePersonProfile, useSeller } from "@/store/useAuthStore";
import type { PaymentHandoff } from "@/types/checkout";
import { formatDate } from "@/utils/formatDate";
import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/subscription/i18n";
import {
  FREE_PLAN,
  getPlanChange,
  getPlans,
  type Membership,
  type Plan,
  type PlanChange,
  type PlanTerm,
} from "../utils/plans";
import useMyPlan from "./useMyPlan";

/** A plan as this seller can take it, for the number of months they chose. */
export interface PlanOffer {
  plan: Plan;
  /** Missing when it isn't sold in their country. */
  term?: PlanTerm;
  change: PlanChange | null;
}

/** The plans on sale, the seller's own, and paying for one of them. */
export default function useSubscription() {
  const { t, i18n } = useTranslation(NAMESPACE);
  const language = useApiLanguage();
  const seller = useSeller();
  const isPerson = usePersonProfile() !== null;
  const { myPlan, ...mine } = useMyPlan();

  const [chosenMonths, setMonths] = useState<number | null>(null);
  const [selected, setSelected] = useState<PlanOffer | null>(null);
  const [isConfirming, setConfirming] = useState(false);
  const [isPaying, setPaying] = useState(false);

  // Without a country the API quotes the price of any
  const variables = { language, countryId: seller?.country?.id };
  const personPlans = useQuery<{ personMemberships: Membership[] }>(PERSON_MEMBERSHIPS, {
    variables,
    skip: !isPerson,
    fetchPolicy: "cache-and-network",
  });
  const businessPlans = useQuery<{ businessMemberships: Membership[] }>(BUSINESS_MEMBERSHIPS, {
    variables,
    skip: isPerson,
    fetchPolicy: "cache-and-network",
  });
  const [createPayment] = useMutation<
    { createMembershipPayment: PaymentHandoff },
    { membershipId: number; returnUrl: string; provider: string }
  >(CREATE_MEMBERSHIP_PAYMENT);

  const query = isPerson ? personPlans : businessPlans;
  const memberships =
    (isPerson ? personPlans.data?.personMemberships : businessPlans.data?.businessMemberships) ?? [];
  const plans = getPlans(memberships, (key) => t(`names.${key}`));

  const paidTerms = plans.flatMap(({ key, terms }) => (key === FREE_PLAN ? [] : terms));
  const lengths = [...new Set(paidTerms.map(({ months }) => months))].sort((a, b) => a - b);
  const months = chosenMonths ?? lengths[0];

  // Nothing is on sale until we know which plan they already have
  const offers: PlanOffer[] = myPlan
    ? plans.map((plan) => ({
        plan,
        term: plan.terms.find((term) => term.months === months) ?? plan.terms[0],
        change: getPlanChange(plan.key, myPlan),
      }))
    : [];

  const select = (offer: PlanOffer) => {
    setSelected(offer);
    setConfirming(true);
  };

  const pay = async ({ plan, term }: PlanOffer) => {
    if (!term) return;
    setPaying(true);
    try {
      const { data } = await createPayment({
        variables: {
          membershipId: term.id,
          returnUrl: paymentReturnUrl(DEFAULT_PAYMENT_PROVIDER),
          provider: DEFAULT_PAYMENT_PROVIDER,
        },
      });
      const payment = data?.createMembershipPayment;
      if (!payment) throw new Error("The payment came back empty");
      await openPaymentHandoff(payment.redirect);

      // The server decides whether it was paid, not the closed browser: a paid term moves the end date
      const active = (await mine.refetch()).data?.mySubscription;
      setConfirming(false);
      if (active?.plan === plan.key && active.endDate !== myPlan?.endDate) {
        const date = formatDate(active.endDate, i18n.language, "long");
        showSuccess({
          title: t("feedback.activatedTitle"),
          message: t("feedback.activated", { plan: plan.label, date }),
        });
      } else {
        showError({ title: t("feedback.pendingTitle"), message: t("feedback.pending") });
      }
    } catch (error) {
      logger.error("Subscription payment", error);
      showError({ title: t("feedback.failedTitle"), message: errorMessage(error) });
    } finally {
      setPaying(false);
    }
  };

  return {
    offers,
    lengths,
    months,
    setMonths,
    myPlan,
    currentPlan: plans.find(({ key }) => key === myPlan?.plan),
    currentTerm: paidTerms.find(({ id }) => id === Number(myPlan?.membershipId)),
    loading: (query.loading && memberships.length === 0) || (mine.loading && !myPlan),
    error: query.error ?? mine.error,
    refetch: () => Promise.all([query.refetch(), mine.refetch()]),
    selected,
    isConfirming,
    isPaying,
    select,
    cancel: () => setConfirming(false),
    pay,
  };
}
