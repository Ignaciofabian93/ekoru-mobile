import { Logout } from "@/api/auth/logout";
import { REST_URL } from "@/config/endpoints";
import { clientContextHeaders } from "@/lib/clientContext";
import useAuthStore from "@/store/useAuthStore";

type RenewedSession = { token: string; refreshToken?: string };

let inFlight: Promise<RenewedSession | null> | null = null;

/** Renews the session, one at a time. Null: the gateway refused it. It throws when nobody could tell. */
export function RefreshToken(): Promise<RenewedSession | null> {
  if (!inFlight) {
    inFlight = renew().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

async function renew(): Promise<RenewedSession | null> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) return null;

  // Not the axios client: a 401 here would loop back into its interceptor
  const response = await fetch(`${REST_URL}/refresh`, {
    method: "POST",
    headers: { ...clientContextHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Session renewal failed (${response.status})`);

  const data = (await response.json()) as RenewedSession;
  if (!data?.token) throw new Error("Session renewal failed (no token)");

  // Signed out, or in as someone else, in the meantime: this session is nobody's
  if (useAuthStore.getState().refreshToken !== refreshToken) {
    if (data.refreshToken) void Logout(data.refreshToken);
    throw new Error("The session changed during its renewal");
  }

  await useAuthStore.getState().updateToken(data.token, data.refreshToken);
  return data;
}
