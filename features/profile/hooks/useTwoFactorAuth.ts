import { enrollTrustedDevice, removeTrustedDevice } from "@/api/auth/twoFactor";
import { showError, showSuccess } from "@/lib/toast";
import {
  canUseBiometrics,
  forgetTrustedDevice,
  getTrustedDeviceId,
  saveTrustedDevice,
} from "@/lib/trustedDevice";
import useAuthStore from "@/store/useAuthStore";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { NAMESPACE } from "../ui/settings/i18n";
import useSavePreferences from "./useSavePreferences";

/** Asks for an emailed code at sign-in, or for the fingerprint or face on a trusted phone. */
export default function useTwoFactorAuth() {
  const { t } = useTranslation(NAMESPACE);
  const seller = useAuthStore((s) => s.seller);
  const savePreferences = useSavePreferences();

  const [enabled, setEnabled] = useState<boolean>(seller?.preferences?.enableTwoFactorAuth ?? false);
  const [biometric, setBiometric] = useState(false);
  const [busy, setBusy] = useState<"twoFactor" | "biometric" | null>(null);
  const [biometricsAvailable] = useState(canUseBiometrics);

  useEffect(() => {
    let active = true;
    void getTrustedDeviceId().then((id) => {
      if (active) setBiometric(Boolean(id));
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleTwoFactor = async (next: boolean) => {
    setBusy("twoFactor");
    setEnabled(next);
    try {
      await savePreferences({ enableTwoFactorAuth: next });
      if (!next) {
        // The server forgets the phone along with the setting
        await forgetTrustedDevice();
        setBiometric(false);
      }
      showSuccess({
        title: next ? t("security.twoFactorOn") : t("security.twoFactorOff"),
        message: next ? t("security.twoFactorOnMessage") : t("security.twoFactorOffMessage"),
      });
    } catch {
      setEnabled(!next);
      showError({ title: t("security.title"), message: t("saveFailed") });
    } finally {
      setBusy(null);
    }
  };

  const toggleBiometric = async (next: boolean) => {
    setBusy("biometric");
    try {
      if (next) {
        const { deviceId, deviceSecret } = await enrollTrustedDevice({
          name: Platform.OS === "ios" ? "iOS" : "Android",
        });
        try {
          // Saving it is what asks for the finger or face
          await saveTrustedDevice({
            deviceId,
            deviceSecret,
            prompt: t("security.biometricPrompt"),
          });
        } catch (err) {
          // Cancelled: this phone keeps nothing to be trusted for
          await removeTrustedDevice(deviceId).catch(() => undefined);
          throw err;
        }
        setBiometric(true);
      } else {
        const deviceId = await getTrustedDeviceId();
        // Even offline: what the server keeps is useless without this secret
        if (deviceId) await removeTrustedDevice(deviceId).catch(() => undefined);
        await forgetTrustedDevice();
        setBiometric(false);
      }
    } catch {
      showError({ title: t("security.title"), message: t("security.biometricFailed") });
    } finally {
      setBusy(null);
    }
  };

  return {
    enabled,
    biometric,
    biometricsAvailable,
    busy,
    toggleTwoFactor,
    toggleBiometric,
  };
}
