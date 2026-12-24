import {
  CANCEL_SERVICE_BOOKING,
  COMPLETE_SERVICE_BOOKING,
  GET_MY_PROVIDER_BOOKINGS,
  GET_MY_SERVICE_BOOKINGS,
  UPDATE_SERVICE_BOOKING_STATUS,
} from "@/graphql/services/bookings";
import { attempt } from "@/lib/errors";
import { useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import type { ProviderMove, ServiceBooking } from "../utils/bookings";
import useRecords from "./useRecords";

const refetchQueries = [{ query: GET_MY_SERVICE_BOOKINGS }, { query: GET_MY_PROVIDER_BOOKINGS }];

/** The bookings the seller made and, as a provider, the ones they received. */
export default function useBookings() {
  const { t } = useTranslation(NAMESPACE);
  const made = useRecords<ServiceBooking>(GET_MY_SERVICE_BOOKINGS, "myServiceBookings");
  const received = useRecords<ServiceBooking>(GET_MY_PROVIDER_BOOKINGS, "myProviderBookings");
  const [updateStatus, updating] = useMutation(UPDATE_SERVICE_BOOKING_STATUS, { refetchQueries });
  const [completeBooking, completing] = useMutation(COMPLETE_SERVICE_BOOKING, { refetchQueries });
  const [cancelBooking, cancelling] = useMutation(CANCEL_SERVICE_BOOKING, { refetchQueries });

  const move = (id: string, status: ProviderMove) =>
    attempt(
      () =>
        status === "COMPLETED"
          ? completeBooking({ variables: { id } })
          : updateStatus({ variables: { id, status } }),
      t("bookings.error"),
    );

  const cancel = (id: string, reason: string) =>
    attempt(() => cancelBooking({ variables: { id, reason } }), t("bookings.error"));

  return {
    made,
    received,
    busy: updating.loading || completing.loading || cancelling.loading,
    move,
    cancel,
  };
}
