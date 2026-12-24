import { Login, type LoginSession, type TwoFactorChallenge } from "@/api/auth/login";
import {
  resendLoginCode,
  TWO_FACTOR_EXPIRED,
  verifyLoginCode,
  verifyLoginDevice,
} from "@/api/auth/twoFactor";
import { GET_ME } from "@/graphql/auth/login";
import useAppRouter from "@/hooks/useAppRouter";
import { errorMessage, readGatewayError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { showError, showSuccess } from "@/lib/toast";
import { forgetTrustedDevice, getTrustedDeviceId, readTrustedDeviceSecret } from "@/lib/trustedDevice";
import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { sanitizeCode, sanitizeEmail, sanitizeOnSubmit } from "@/utils/inputSanitize";
import { useApolloClient } from "@apollo/client/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

/** The gateway's code when the phone it was asked about is no longer trusted. */
const DEVICE_REFUSED = "TWO_FACTOR_DEVICE_REFUSED";

export default function useLogin() {
  const { back } = useAppRouter();
  const { t } = useTranslation(NAMESPACE);
  const client = useApolloClient();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Two-step verification
  const [step, setStep] = useState<"password" | "code">("password");
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [code, setCodeValue] = useState("");
  const [notice, setNotice] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(0);
  const [resending, setResending] = useState(false);

  // The "send again" countdown
  useEffect(() => {
    if (step !== "code") return;
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= resendAt) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [step, resendAt]);

  const resendIn = Math.max(0, Math.ceil((resendAt - now) / 1000));

  const waitBeforeResend = (seconds: number) => {
    const time = Date.now();
    setNow(time);
    setResendAt(time + seconds * 1000);
  };

  const handleFieldChange = ({ name, value }: { name: string; value: string }) => {
    if (name === "email") setEmail(sanitizeEmail(value));
    if (name === "password") setPassword(value);
  };

  const backToPassword = () => {
    setStep("password");
    setChallengeToken(null);
    setCodeValue("");
    setNotice("");
  };

  const showFailure = (err: unknown) => showError({ title: t("errorTitle"), message: errorMessage(err) });

  /** Tokens in hand: load the profile, keep the session and leave the screen. */
  const completeSignIn = async (authData: Partial<LoginSession> | null) => {
    if (!authData?.token) {
      showError({
        title: t("errorTitle"),
        message: t("invalidCredentials"),
      });
      setLoading(false);
      return;
    }

    // The store has no token until setSession runs, so it goes in the headers
    let data: { me: Seller } | null = null;
    try {
      const result = await client.query<{ me: Seller }>({
        query: GET_ME,
        context: {
          headers: { Authorization: `Bearer ${authData.token}` },
        },
        fetchPolicy: "no-cache",
      });
      data = result.data ?? null;
    } catch (gqlErr) {
      logger.error("[Login] GraphQL GET_ME failed:", gqlErr);
      showFailure(gqlErr);
      setLoading(false);
      return;
    }

    if (!data?.me) {
      showError({
        title: t("errorTitle"),
        message: t("userNotFound"),
      });
      setLoading(false);
      return;
    }

    try {
      await setSession(authData.token, data.me, authData.refreshToken);
    } catch (err) {
      showFailure(err);
      setLoading(false);
      return;
    }

    // One commit for the spinner and the screen change: apart, Fabric crashes with two parents
    back("/(tabs)", () => setLoading(false));
  };

  /** Shows the code step after asking the gateway to email a code. */
  const requestEmailCode = async (token: string): Promise<string | null> => {
    try {
      const result = await resendLoginCode({ challengeToken: token });
      setNotice(result.message);
      waitBeforeResend(result.resendAfterSeconds);
      setStep("code");
      return result.message;
    } catch (err) {
      showFailure(err);
      if (readGatewayError(err).code === TWO_FACTOR_EXPIRED) {
        backToPassword();
      } else {
        // Nothing went out; leave "send again" available right away.
        waitBeforeResend(0);
        setStep("code");
      }
      return null;
    }
  };

  /** Confirms with the fingerprint or face; false falls back to an emailed code. */
  const tryBiometrics = async (token: string): Promise<boolean> => {
    const deviceId = await getTrustedDeviceId();
    if (!deviceId) return false;

    const read = await readTrustedDeviceSecret(t("twoFactor.biometricPrompt"));
    if (read.status === "gone") {
      // Biometrics changed on the phone; it has to be trusted again.
      await forgetTrustedDevice();
      return false;
    }
    if (read.status === "cancelled") return false;

    let session: LoginSession;
    try {
      session = await verifyLoginDevice({
        challengeToken: token,
        deviceId,
        deviceSecret: read.secret,
      });
    } catch (err) {
      if (readGatewayError(err).code === DEVICE_REFUSED) {
        await forgetTrustedDevice();
        return false;
      }
      showFailure(err);
      backToPassword();
      setLoading(false);
      return true;
    }
    await completeSignIn(session);
    return true;
  };

  const startSecondStep = async (challenge: TwoFactorChallenge) => {
    setChallengeToken(challenge.challengeToken);
    setCodeValue("");

    if (challenge.methods.includes("BIOMETRIC")) {
      if (await tryBiometrics(challenge.challengeToken)) return;
      await requestEmailCode(challenge.challengeToken);
      setLoading(false);
      return;
    }

    // Without biometrics on offer, this phone is no longer trusted
    if (await getTrustedDeviceId()) await forgetTrustedDevice();
    setNotice(challenge.message);
    waitBeforeResend(challenge.resendAfterSeconds);
    setStep("code");
    setLoading(false);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showError({
        title: t("errorTitle"),
        message: t("fieldsRequired"),
      });
      return;
    }

    setLoading(true);
    try {
      // The tokens, or a second step when the seller turned it on
      let authData: LoginSession | TwoFactorChallenge;
      try {
        authData = await Login({
          email: sanitizeOnSubmit(email),
          password,
          deviceId: await getTrustedDeviceId(),
        });
      } catch (restErr) {
        logger.error("[Login] REST Login failed:", restErr);
        showFailure(restErr);
        setLoading(false);
        return;
      }

      if (authData?.twoFactorRequired) {
        await startSecondStep(authData);
        return;
      }

      await completeSignIn(authData);
    } catch (err) {
      logger.error("[Login] Unexpected error:", err);
      showFailure(err);
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!challengeToken) return;
    if (code.length !== 6) {
      showError({ title: t("errorTitle"), message: t("twoFactor.codeRequired") });
      return;
    }

    setLoading(true);
    let session: LoginSession;
    try {
      session = await verifyLoginCode({ challengeToken, code });
    } catch (err) {
      showFailure(err);
      if (readGatewayError(err).code === TWO_FACTOR_EXPIRED) backToPassword();
      else setCodeValue("");
      setLoading(false);
      return;
    }
    await completeSignIn(session);
  };

  const handleResend = async () => {
    if (!challengeToken || resendIn > 0 || resending) return;
    setResending(true);
    const sent = await requestEmailCode(challengeToken);
    if (sent) showSuccess({ title: t("twoFactor.title"), message: sent });
    setResending(false);
  };

  return {
    email,
    password,
    loading,
    handleLogin,
    handleFieldChange,
    step,
    code,
    setCode: (value: string) => setCodeValue(sanitizeCode(value)),
    notice,
    resendIn,
    resending,
    handleVerifyCode,
    handleResend,
    backToPassword,
  };
}
