import { ADD_SERVICE_BOOKING, GET_MY_SERVICE_BOOKINGS } from "@/graphql/services/bookings";
import { attempt } from "@/lib/errors";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

interface BookingDraft {
  /** `YYYY-MM-DD` */
  date: string;
  /** Free text, e.g. "10:00 – 12:00". */
  timeSlot: string;
  notes: string;
}

/** Asks for a booking, which the provider confirms and is paid for on site. */
export default function useBookService(serviceId: string) {
  const { t } = useTranslation(NAMESPACE);
  const [draft, setDraft] = useState<BookingDraft>({ date: "", timeSlot: "", notes: "" });
  const [isSent, setIsSent] = useState(false);
  const [addBooking, { loading }] = useMutation(ADD_SERVICE_BOOKING, {
    refetchQueries: [{ query: GET_MY_SERVICE_BOOKINGS }],
  });

  const submit = async () => {
    const input = {
      serviceId: Number(serviceId),
      // Noon: a bare date is midnight in UTC, which is the day before in Chile.
      scheduledDate: new Date(`${draft.date}T12:00:00`).toISOString(),
      scheduledTimeSlot: draft.timeSlot.trim() || undefined,
      clientNotes: draft.notes.trim() || undefined,
    };
    setIsSent(await attempt(() => addBooking({ variables: { input } }), t("detail.booking.errors.failed")));
  };

  return {
    draft,
    update: <K extends keyof BookingDraft>(key: K, value: BookingDraft[K]) =>
      setDraft((prev) => ({ ...prev, [key]: value })),
    isValid: draft.date !== "",
    isSent,
    loading,
    submit,
  };
}
