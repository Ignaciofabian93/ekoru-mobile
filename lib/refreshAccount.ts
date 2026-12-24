import { GET_ME } from "@/graphql/auth/login";
import client from "@/lib/apollo";
import { logger } from "@/lib/logger";
import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";

/** Brings the signed-in account up to date: points, level and whatever changed on another device. */
export default async function refreshAccount(): Promise<void> {
  const { seller, token, refreshSeller } = useAuthStore.getState();
  if (!seller || !token) return;
  try {
    const { data } = await client.query<{ me: Seller | null }>({ query: GET_ME, fetchPolicy: "no-cache" });
    const me = data?.me;
    // Signed out, or edited the profile, while the answer came: what is stored is newer
    if (!me || useAuthStore.getState().seller !== seller) return;
    if (JSON.stringify(me) !== JSON.stringify(seller)) await refreshSeller(me);
  } catch (error) {
    logger.warn("refreshAccount", error);
  }
}
