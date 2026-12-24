import { REST_URL } from "@/config/endpoints";
import { clientContextHeaders } from "@/lib/clientContext";

/** Ends the session on the server; without connection, its refresh token expires on its own. */
export async function Logout(refreshToken: string): Promise<void> {
  // Not the axios client: a 401 here must not renew what is being closed
  await fetch(`${REST_URL}/logout`, {
    method: "POST",
    headers: { ...clientContextHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  }).catch(() => undefined);
}
