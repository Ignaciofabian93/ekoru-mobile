import useMyListings from "@/features/profile/hooks/useMyListings";
import { P2P_DEAL_SETTINGS } from "@/graphql/deals/queries";
import useAppRouter from "@/hooks/useAppRouter";
import { useQuery } from "@apollo/client/react";
import { useState } from "react";
import { exchangeCash } from "../utils";
import useProposeDeal from "./useProposeDeal";

interface DealSettings {
  compensationThresholdClp: number;
  completionPoints: number;
}

/** Offers one of the viewer's own products for somebody else's. */
export default function useExchangeProposal(requested: { id: number; price: number }) {
  const { replace } = useAppRouter();
  const { proposeExchange } = useProposeDeal();
  const { listings, loading, error, refetch } = useMyListings("PRODUCT");
  const { data } = useQuery<{ p2pDealSettings: DealSettings }>(P2P_DEAL_SETTINGS);
  const [offeredId, setOfferedId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const offered = listings.find(({ id }) => id === offeredId);
  const settings = data?.p2pDealSettings;

  const send = async () => {
    if (!offered) return;
    setIsSending(true);
    const isSent = await proposeExchange(requested.id, offered.id, message.trim() || undefined);
    if (isSent) replace("/(deals)?tab=buyer", () => setIsSending(false));
    else setIsSending(false);
  };

  return {
    offers: { listings, loading, error, refetch },
    offered,
    offer: setOfferedId,
    message,
    setMessage,
    settings,
    /** Null when nobody owes any. */
    cash:
      offered && settings
        ? exchangeCash(requested.price, offered.price, settings.compensationThresholdClp)
        : null,
    isSending,
    send,
  };
}
