import api from "@/api/client";
import { REST_URL } from "@/config/endpoints";
import axios from "axios";
import type { LoginSession } from "./login";

/**
 * The second sign-in step and trusted phones (WEB-20). The gateway keeps the
 * challenge; the app only carries its token between these calls.
 */

/** The gateway's `code` on a 400 when the challenge is gone: start over. */
export const TWO_FACTOR_EXPIRED = "TWO_FACTOR_EXPIRED";

export type ResendResponse = {
  codeSent: boolean;
  expiresInSeconds: number;
  resendAfterSeconds: number;
  message: string;
};

export async function verifyLoginCode({
  challengeToken,
  code,
}: {
  challengeToken: string;
  code: string;
}) {
  const { data } = await api.post<LoginSession>(`${REST_URL}/auth/verify`, {
    challengeToken,
    code,
  });
  return data;
}

/** Passes the step with the secret the phone keeps behind biometrics. */
export async function verifyLoginDevice({
  challengeToken,
  deviceId,
  deviceSecret,
}: {
  challengeToken: string;
  deviceId: string;
  deviceSecret: string;
}) {
  const { data } = await api.post<LoginSession>(`${REST_URL}/auth/verify`, {
    challengeToken,
    deviceId,
    deviceSecret,
  });
  return data;
}

export async function resendLoginCode({ challengeToken }: { challengeToken: string }) {
  const { data } = await api.post<ResendResponse>(`${REST_URL}/auth/resend`, {
    challengeToken,
  });
  return data;
}

/** Trusts this phone; the secret comes back once. Needs a session. */
export async function enrollTrustedDevice({ name }: { name?: string }) {
  const { data } = await api.post<{ deviceId: string; deviceSecret: string }>(
    `${REST_URL}/devices`,
    { name },
  );
  return data;
}

export async function removeTrustedDevice(deviceId: string) {
  const { data } = await api.delete<{ success: boolean }>(
    `${REST_URL}/devices/${encodeURIComponent(deviceId)}`,
  );
  return data;
}

/** The gateway's message and code on a refused request, when it sent one. */
export function readGatewayError(err: unknown): { message?: string; code?: string } {
  if (!axios.isAxiosError(err)) return {};
  const body = err.response?.data as { message?: unknown; code?: unknown } | undefined;
  return {
    message: typeof body?.message === "string" ? body.message : undefined,
    code: typeof body?.code === "string" ? body.code : undefined,
  };
}
