import { UPDATE_SELLER_PREFERENCES } from "@/graphql/auth/profile";
import useAuthStore from "@/store/useAuthStore";
import type { SellerPreferences } from "@/types/user";
import { useMutation } from "@apollo/client/react";

/** Saves the seller's preferences on the server, which acts on them, and on the device. */
export default function useSavePreferences() {
  const seller = useAuthStore((s) => s.seller);
  const refreshSeller = useAuthStore((s) => s.refreshSeller);
  const [updatePreferences] = useMutation<{ updateSellerPreferences: SellerPreferences }>(
    UPDATE_SELLER_PREFERENCES,
    { fetchPolicy: "no-cache" },
  );

  return async (input: Partial<SellerPreferences>) => {
    const { data } = await updatePreferences({ variables: { input } });
    const saved = data?.updateSellerPreferences ?? seller?.preferences;
    if (seller && saved) await refreshSeller({ ...seller, preferences: { ...saved, ...input } });
  };
}
