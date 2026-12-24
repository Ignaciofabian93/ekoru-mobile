import useBiometricAuth from "@/hooks/useBiometricAuth";
import useAuthStore from "@/store/useAuthStore";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/settings/i18n";

/** Whether this phone asks for the fingerprint or face to open the app. */
export default function useAppLockSetting() {
  const { t } = useTranslation(NAMESPACE);
  const isEnabled = useAuthStore((state) => state.appLockEnabled);
  const setAppLock = useAuthStore((state) => state.setAppLock);
  const { isAvailable, authenticate } = useBiometricAuth();

  // Asked both ways: to know that it will let them in, and that it is them who turns it off
  const toggle = async (next: boolean) => {
    if (await authenticate(t("security.biometricPrompt"))) await setAppLock(next);
  };

  return { isOffered: isAvailable || isEnabled, isEnabled, toggle };
}
