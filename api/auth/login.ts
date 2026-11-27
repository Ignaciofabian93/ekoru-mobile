import api from "@/api/client";
import { REST_URL } from "@/config/endpoints";

/** Signed in. */
export type LoginSession = {
  token: string;
  refreshToken: string;
  message: string;
  twoFactorRequired?: undefined;
};

/**
 * The password was right and the seller turned two-step verification on
 * (WEB-20): no tokens yet. `BIOMETRIC` comes first when this phone was trusted;
 * then no email was sent (`codeSent: false`) until the app asks for one.
 */
export type TwoFactorChallenge = {
  twoFactorRequired: true;
  challengeToken: string;
  methods: Array<"EMAIL" | "BIOMETRIC">;
  codeSent: boolean;
  expiresInSeconds: number;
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
  // `twoFactor` says this build can show the second step; store builds
  // without it get a message to update the app instead of a half sign-in.
  const { data } = await api.post<LoginSession | TwoFactorChallenge>(`${REST_URL}/auth`, {
    email,
    password,
    twoFactor: true,
    ...(deviceId ? { deviceId } : {}),
  });
  return data;
}
