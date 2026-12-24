import RecordCard, { RecordActions, RecordField } from "@/components/Cards/RecordCard/RecordCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import ContactButton from "@/features/chat/ui/ContactButton";
import ReviewButton from "@/features/reviews/ui/ReviewButton";
import useConfirm from "@/hooks/useConfirm";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { getSellerName } from "@/utils/seller";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import {
  BOOKING_TONE,
  isCancellable,
  PROVIDER_MOVES,
  type ProviderMove,
  type ServiceBooking,
} from "../../utils/bookings";

interface BookingCardProps {
  booking: ServiceBooking;
  /** Seen from the provider's side. */
  isReceived: boolean;
  busy: boolean;
  onMove: (to: ProviderMove) => void;
  onCancel: (reason: string) => void;
}

export default function BookingCard({ booking, isReceived, busy, onMove, onCancel }: BookingCardProps) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const confirm = useConfirm();
  const moves = isReceived ? (PROVIDER_MOVES[booking.status] ?? []) : [];

  const ask = (name: string) =>
    confirm({
      title: t(`bookings.dialog.${name}Title`),
      message: t(`bookings.dialog.${name}Message`),
      confirmLabel: t("bookings.dialog.yes"),
      cancelLabel: tCommon("common.back"),
      destructive: true,
    });

  const move = async (to: ProviderMove) => {
    const closes = to === "COMPLETED" || to === "NO_SHOW";
    if (!closes || (await ask(to))) onMove(to);
  };

  const cancel = async () => {
    if (await ask("cancel")) onCancel(t(`bookings.dialog.${isReceived ? "provider" : "client"}Reason`));
  };

  return (
    <RecordCard
      title={booking.service?.name ?? t("bookings.unknownService")}
      status={{ label: t(`bookings.status.${booking.status}`), tone: BOOKING_TONE[booking.status] }}
    >
      <Text size="sm" weight="medium">
        {[formatDate(booking.scheduledDate, i18n.language), booking.scheduledTimeSlot]
          .filter(Boolean)
          .join(" · ")}
      </Text>
      <Text size="sm" weight="medium">
        {`${formatPrice(booking.agreedPrice)} · ${t("bookings.paidOnSite")}`}
      </Text>
      {isReceived ? <RecordField label={t("bookings.client")} value={getSellerName(booking.client)} /> : null}
      <RecordField label={t("bookings.notes")} value={booking.clientNotes} />
      <RecordField label={t("bookings.cancelReason")} value={booking.cancellationReason} />

      <RecordActions>
        {!isReceived && booking.status === "COMPLETED" && booking.service ? (
          <ReviewButton kind="SERVICE" id={booking.service.id} name={booking.service.name} />
        ) : null}
        {moves.map((to) => (
          <MainButton
            key={to}
            text={t(`bookings.actions.${to}`)}
            size="sm"
            variant={to === "NO_SHOW" ? "outline" : "primary"}
            disabled={busy}
            onPress={() => void move(to)}
          />
        ))}
        <ContactButton
          itemType="SERVICE"
          itemId={booking.serviceId}
          counterpartId={isReceived ? booking.clientId : booking.providerId}
          fullWidth={false}
        />
        {isCancellable(booking.status) ? (
          <MainButton
            text={t("bookings.actions.CANCEL")}
            size="sm"
            variant="ghost"
            disabled={busy}
            onPress={() => void cancel()}
          />
        ) : null}
      </RecordActions>
    </RecordCard>
  );
}
