import { CANCEL_MY_EVENT_REGISTRATION, REGISTER_FOR_COMMUNITY_EVENT } from "@/graphql/community/mutations";
import { GET_MY_EVENT_REGISTRATIONS } from "@/graphql/community/queries";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import type { EventRegistration } from "../types";

export interface Attendee {
  name: string;
  email: string;
}

/** The places the person holds, and how to take or release one. */
export default function useEventRegistrations() {
  const { t } = useTranslation(NAMESPACE);
  const isAuthenticated = useIsAuthenticated();
  const { data } = useQuery<{ myCommunityEventRegistrations: { nodes: EventRegistration[] } }>(
    GET_MY_EVENT_REGISTRATIONS,
    { skip: !isAuthenticated, fetchPolicy: "cache-and-network" },
  );
  const refetchQueries = ["GetCommunityEvents", ...(isAuthenticated ? ["GetMyEventRegistrations"] : [])];
  const [register, { loading: isReserving }] = useMutation(REGISTER_FOR_COMMUNITY_EVENT, { refetchQueries });
  const [cancel, { loading: isReleasing }] = useMutation(CANCEL_MY_EVENT_REGISTRATION, { refetchQueries });

  return {
    registrationFor: (eventId: number) =>
      data?.myCommunityEventRegistrations.nodes.find(({ communityPostId }) => communityPostId === eventId),
    isReserving,
    isReleasing,
    /** Tells whether the place was taken. */
    reserve: async (eventId: number, { name, email }: Attendee): Promise<boolean> => {
      const input = { eventId, name: name.trim(), email: email.trim() };
      const isReserved = await attempt(() => register({ variables: { input } }), t("events.errors.register"));
      if (isReserved) showSuccess({ message: t("events.registered") });
      return isReserved;
    },
    release: async (registrationId: number): Promise<void> => {
      const isReleased = await attempt(
        () => cancel({ variables: { id: registrationId } }),
        t("events.errors.cancel"),
      );
      if (isReleased) showSuccess({ message: t("events.cancelled") });
    },
  };
}
