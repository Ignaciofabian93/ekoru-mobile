import api from "@/api/client";
import { REST_URL } from "@/config/endpoints";

/** Signed in. */
export type LoginSession = {
  token: string;
  refreshToken: string;
  twoFactorRequired?: undefined;
};

/** The password was right, but two-step verification is on: no tokens yet. */
export type TwoFactorChallenge = {
  twoFactorRequired: true;
  challengeToken: string;
  methods: Array<"EMAIL" | "BIOMETRIC">;
  resendAfterSeconds: number;
  message: string;
};

export async function Login({
  email,
  password,
  deviceId,
}: {
  email: string;
  password: string;
  /** The trusted-phone id, when this phone was enrolled for biometrics. */
  deviceId?: string | null;
}) {
  // Tells the gateway this build can show the second step
  const { data } = await api.post<LoginSession | TwoFactorChallenge>(`${REST_URL}/auth`, {
    email,
    password,
    twoFactor: true,
    ...(deviceId ? { deviceId } : {}),
  });
  return data;
}
