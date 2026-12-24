import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import { useLocalSearchParams } from "expo-router";
import { FileText } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useQuotations from "../hooks/useQuotations";
import { NAMESPACE } from "../i18n";
import QuoteCard from "../ui/quotes/QuoteCard";

type Tab = "sent" | "received";

export default function QuotationsScreen() {
  const { t } = useTranslation(NAMESPACE);
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === "received" ? "received" : "sent");
  const quotes = useQuotations();
  const { items, loading, refreshing, error, refetch } = quotes[tab];
  const waiting = quotes.received.items.filter(({ status }) => status === "PENDING").length;

  return (
    <MainLayout refresh={{ refreshing, onRefresh: refetch }}>
      <GradientHeader
        icon={FileText}
        tone="purple"
        title={t("quotes.title")}
        subtitle={t("quotes.subtitle")}
      />
      <PageBody className="gap-3">
        <SegmentedTabs
          options={[
            { value: "sent", label: t("quotes.tabs.sent") },
            { value: "received", label: t("quotes.tabs.received"), count: waiting },
          ]}
          value={tab}
          onChange={setTab}
        />
        {items.length === 0 ? (
          <ListPlaceholder
            loading={loading}
            error={error}
            errorTitle={t("quotes.loadError")}
            onRetry={refetch}
            empty={{
              icon: FileText,
              title: t(`quotes.empty.${tab}.title`),
              description: t(`quotes.empty.${tab}.description`),
            }}
          />
        ) : null}
        {items.map((quotation) => (
          <QuoteCard
            key={quotation.id}
            quotation={quotation}
            isReceived={tab === "received"}
            quotes={quotes}
          />
        ))}
      </PageBody>
    </MainLayout>
  );
}
