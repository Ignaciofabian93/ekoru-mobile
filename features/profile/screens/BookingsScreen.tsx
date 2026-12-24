import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import { useLocalSearchParams } from "expo-router";
import { CalendarClock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useBookings from "../hooks/useBookings";
import { NAMESPACE } from "../i18n";
import BookingCard from "../ui/bookings/BookingCard";

type Tab = "made" | "received";

export default function BookingsScreen() {
  const { t } = useTranslation(NAMESPACE);
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === "received" ? "received" : "made");
  const bookings = useBookings();
  const { items, loading, refreshing, error, refetch } = bookings[tab];
  const waiting = bookings.received.items.filter(({ status }) => status === "PENDING").length;

  return (
    <MainLayout refresh={{ refreshing, onRefresh: refetch }}>
      <GradientHeader
        icon={CalendarClock}
        tone="ocean"
        title={t("bookings.title")}
        subtitle={t("bookings.subtitle")}
      />
      <PageBody className="gap-3">
        <SegmentedTabs
          options={[
            { value: "made", label: t("bookings.tabs.made") },
            { value: "received", label: t("bookings.tabs.received"), count: waiting },
          ]}
          value={tab}
          onChange={setTab}
        />
        {items.length === 0 ? (
          <ListPlaceholder
            loading={loading}
            error={error}
            errorTitle={t("bookings.loadError")}
            onRetry={refetch}
            empty={{
              icon: CalendarClock,
              title: t(`bookings.empty.${tab}.title`),
              description: t(`bookings.empty.${tab}.description`),
            }}
          />
        ) : null}
        {items.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            isReceived={tab === "received"}
            busy={bookings.busy}
            onMove={(to) => void bookings.move(booking.id, to)}
            onCancel={(reason) => void bookings.cancel(booking.id, reason)}
          />
        ))}
      </PageBody>
    </MainLayout>
  );
}
