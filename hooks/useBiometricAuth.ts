import * as LocalAuthentication from "expo-local-authentication";
import { useCallback, useEffect, useState } from "react";

/** The phone's own check: fingerprint or face, or its passcode when those fail. */
export default function useBiometricAuth() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [hasFace, setHasFace] = useState(false);

  useEffect(() => {
    async function check() {
      const { FACIAL_RECOGNITION, FINGERPRINT } = LocalAuthentication.AuthenticationType;
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      // Android phones with both ask for the fingerprint
      setHasFace(types.includes(FACIAL_RECOGNITION) && !types.includes(FINGERPRINT));
      setIsAvailable(await LocalAuthentication.isEnrolledAsync());
    }
    void check();
  }, []);

  /** False when they cancel or it isn't them. */
  const authenticate = useCallback(
    async (promptMessage: string): Promise<boolean> =>
      (await LocalAuthentication.authenticateAsync({ promptMessage })).success,
    [],
  );

  return { isAvailable, hasFace, authenticate };
}
