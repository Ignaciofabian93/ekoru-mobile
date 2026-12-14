import { REST_URL } from "@/config/endpoints";
import { clientContextHeaders } from "@/lib/clientContext";
import useAuthStore from "@/store/useAuthStore";

export type RenewedSession = { token: string; refreshToken?: string; success: boolean };

let inFlight: Promise<RenewedSession | null> | null = null;

/**
 * Renews the session with the stored refresh token and saves what comes back.
 *
 * Sends the stored refresh token in the request body (cookie-based refresh
 * does not work in React Native — tokens are stored in expo-secure-store).
 * Uses bare fetch, not the axios client, so a 401 here can't loop back into
 * the axios interceptor that calls it. Imports nothing from `@/api/client`,
 * which imports this.
 *
 * The gateway rotates the refresh token on every renewal and refuses the used
 * one, so:
 * - the new refresh token is saved with the access token. The app used to keep
 *   the old one, so its second renewal was refused and signed the person out;
 * - one renewal runs at a time (GW-8): the GraphQL link and the REST client
 *   both call this, and whoever asks while one is running gets the same
 *   promise instead of spending the same token twice.
 *
 * Resolves to null when there is no session to renew; never rejects.
 */
export function RefreshToken(): Promise<RenewedSession | null> {
  if (!inFlight) {
    inFlight = renew().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

async function renew(): Promise<RenewedSession | null> {
  try {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) return null;

    const response = await fetch(`${REST_URL}/refresh`, {
      method: "POST",
      headers: { ...clientContextHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!response.ok) return null;

    const data = (await response.json()) as RenewedSession;
    if (!data?.token) return null;

    await useAuthStore.getState().updateToken(data.token, data.refreshToken);
    return data;
  } catch {
    return null;
  }
}
