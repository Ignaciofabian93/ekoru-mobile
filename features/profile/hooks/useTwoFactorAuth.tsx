import { enrollTrustedDevice, removeTrustedDevice } from "@/api/auth/twoFactor";
import { UPDATE_SELLER_PREFERENCES } from "@/graphql/auth/profile";
import { showError, showSuccess } from "@/lib/toast";
import {
  canUseBiometrics,
  forgetTrustedDevice,
  getTrustedDeviceId,
  saveTrustedDevice,
} from "@/lib/trustedDevice";
import useAuthStore from "@/store/useAuthStore";
import { useMutation } from "@apollo/client/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { NAMESPACE } from "../ui/settings/i18n";

/**
 * Two-step verification in Settings (WEB-20).
 *
 * The main switch is the account's `SellerPreferences.enableTwoFactorAuth`,
 * the same one the web shows: every sign-in then asks for an emailed code.
 * The second switch trusts this phone, so its sign-ins use the fingerprint or
 * face instead of the code. It only exists while the first is on; turning
 * that off makes the server forget every trusted phone.
 */
export default function useTwoFactorAuth() {
  const { t } = useTranslation(NAMESPACE);
  const seller = useAuthStore((s) => s.seller);
  const refreshSeller = useAuthStore((s) => s.refreshSeller);

  const [enabled, setEnabled] = useState<boolean>(
    seller?.preferences?.enableTwoFactorAuth ?? false,
  );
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

  const [updatePreferences] = useMutation(UPDATE_SELLER_PREFERENCES, {
    fetchPolicy: "no-cache",
  });

  const toggleTwoFactor = async (next: boolean) => {
    setBusy("twoFactor");
    // Optimistic; put back below if the save fails.
    setEnabled(next);
    try {
      await updatePreferences({
        variables: { input: { enableTwoFactorAuth: next } },
      });
      if (!next) {
        // The server forgot this phone along with the setting.
        await forgetTrustedDevice();
        setBiometric(false);
      }
      if (seller?.preferences) {
        await refreshSeller({
          ...seller,
          preferences: { ...seller.preferences, enableTwoFactorAuth: next },
        });
      }
      showSuccess({
        title: next ? t("security.twoFactorOn") : t("security.twoFactorOff"),
        message: next ? t("security.twoFactorOnMessage") : t("security.twoFactorOffMessage"),
      });
    } catch {
      setEnabled(!next);
      showError({ title: t("security.title"), message: t("security.saveFailed") });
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
          // Writing it behind biometrics is what asks for the finger or face.
          await saveTrustedDevice({
            deviceId,
            deviceSecret,
            prompt: t("security.biometricPrompt"),
          });
        } catch (err) {
          // Cancelled: the server shouldn't trust a phone that holds nothing.
          await removeTrustedDevice(deviceId).catch(() => undefined);
          throw err;
        }
        setBiometric(true);
      } else {
        const deviceId = await getTrustedDeviceId();
        // Forget it here even when the server can't be reached; a stale row
        // there unlocks nothing without the secret this removes.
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
