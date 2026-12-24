import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import Notice from "@/components/Feedback/Notice/Notice";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { useLocalSearchParams } from "expo-router";
import { Handshake, ShieldAlert } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useDealActions from "../hooks/useDealActions";
import useDeals from "../hooks/useDeals";
import { NAMESPACE } from "../i18n";
import type { DealPerspective } from "../types";
import DealCard from "../ui/DealCard";
import { firstSide } from "../utils";

export default function DealsScreen() {
  const { t } = useTranslation(NAMESPACE);
  const isAuthenticated = useIsAuthenticated();
  const list = useDeals();
  const actions = useDealActions();
  const { tab: asked } = useLocalSearchParams<{ tab?: string }>();
  const [picked, setPicked] = useState<DealPerspective | null>(
    asked === "buyer" || asked === "seller" ? asked : null,
  );
  const tab = picked ?? firstSide(list);
  // Once chosen it stays put: answering a deal mustn't swap the list under the finger
  if (!picked && isAuthenticated && list.isReady) setPicked(tab);
  const { deals, loading, error } = list[tab];

  const header = (
    <GradientHeader icon={Handshake} tone="purple" title={t("deals")} subtitle={t("subtitle")} />
  );

  if (!isAuthenticated) {
    return (
      <MainLayout>
        {header}
        <EmptyState icon={Handshake} title={t("signInRequired")} fill />
      </MainLayout>
    );
  }

  return (
    <MainLayout refresh={{ refreshing: list.refreshing, onRefresh: list.refetch }}>
      {header}
      <PageBody className="gap-3">
        {list.isBlocked ? <Notice icon={ShieldAlert} tone="red" description={t("blockedBanner")} /> : null}
        <SegmentedTabs
          options={[
            { value: "buyer", label: t("myPurchases"), count: list.buyer.waiting },
            { value: "seller", label: t("mySales"), count: list.seller.waiting },
          ]}
          value={tab}
          onChange={setPicked}
        />
        {deals.length === 0 ? (
          <ListPlaceholder
            loading={loading}
            error={error}
            errorTitle={t("loadError")}
            onRetry={list.refetch}
            empty={{ icon: Handshake, title: t("noDeals") }}
          />
        ) : null}
        {deals.map((deal) => (
          <DealCard key={deal.id} deal={deal} perspective={tab} actions={actions} />
        ))}
      </PageBody>
    </MainLayout>
  );
}
