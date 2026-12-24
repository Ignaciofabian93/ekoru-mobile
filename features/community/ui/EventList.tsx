import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { ScreenSection, SectionHeader } from "@/components/Layout";
import { Pagination } from "@/components/Patterns/Catalog";
import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useCommunityEvents, { type EventScope } from "../hooks/useCommunityEvents";
import useEventRegistrations, { type Attendee } from "../hooks/useEventRegistrations";
import { NAMESPACE } from "../i18n";
import type { CommunityEvent } from "../types";
import EventCard from "./EventCard";
import ReservationSheet from "./ReservationSheet";

/** The upcoming events: all of them, or those of a category or subcategory. */
export default function EventList(scope: EventScope) {
  const { t } = useTranslation(NAMESPACE);
  const list = useCommunityEvents(scope);
  const { registrationFor, reserve, release, isReserving, isReleasing } = useEventRegistrations();
  const [reserving, setReserving] = useState<CommunityEvent | null>(null);

  const confirm = async (event: CommunityEvent, attendee: Attendee) => {
    if (await reserve(event.id, attendee)) setReserving(null);
  };

  return (
    <ScreenSection>
      <SectionHeader title={t("events.title")} subtitle={t("events.subtitle")} />
      {list.events.length === 0 ? (
        <ListPlaceholder
          loading={list.loading}
          error={list.error}
          onRetry={list.refetch}
          empty={{ icon: CalendarDays, tone: "violet", title: t("events.empty") }}
        />
      ) : null}
      {list.events.map((event) => {
        const registration = registrationFor(event.id);
        return (
          <EventCard
            key={event.id}
            event={event}
            isReserved={registration !== undefined}
            busy={isReserving || isReleasing}
            onReserve={() => setReserving(event)}
            onRelease={() => registration && void release(registration.id)}
          />
        );
      })}
      <Pagination list={list} />
      {reserving ? (
        <ReservationSheet
          event={reserving}
          loading={isReserving}
          onConfirm={(attendee) => void confirm(reserving, attendee)}
          onClose={() => setReserving(null)}
        />
      ) : null}
    </ScreenSection>
  );
}
