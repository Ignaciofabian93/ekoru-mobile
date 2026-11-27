import * as SecureStore from "expo-secure-store";

/**
 * This phone's trust for biometric sign-in (WEB-20).
 *
 * The gateway gives an enrolled phone an id and a secret. The id is kept
 * plainly and sent with every sign-in, so the gateway knows to offer
 * biometrics. The secret sits in the keychain behind the fingerprint or face
 * (`requireAuthentication`), and reading it is what shows the prompt. The OS
 * throws the key away when biometrics change (a new fingerprint, a new face),
 * so someone who adds their own can't use it.
 */

const DEVICE_ID_KEY = "trusted_device_id";
const DEVICE_SECRET_KEY = "trusted_device_secret";

/** What reading the secret came to. */
export type SecretRead =
  | { status: "ok"; secret: string }
  /** The person cancelled or the scan failed: offer the email code, keep the phone. */
  | { status: "cancelled" }
  /** Gone or invalidated by a biometrics change: this phone must enroll again. */
  | { status: "gone" };

/** Whether this phone can keep a secret behind biometrics. */
export function canUseBiometrics(): boolean {
  try {
    return SecureStore.canUseBiometricAuthentication();
  } catch {
    return false;
  }
}

export function getTrustedDeviceId(): Promise<string | null> {
  return SecureStore.getItemAsync(DEVICE_ID_KEY).catch(() => null);
}

export async function readTrustedDeviceSecret(prompt: string): Promise<SecretRead> {
  try {
    const secret = await SecureStore.getItemAsync(DEVICE_SECRET_KEY, {
      requireAuthentication: true,
      authenticationPrompt: prompt,
    });
    return secret ? { status: "ok", secret } : { status: "gone" };
  } catch {
    return { status: "cancelled" };
  }
}

/** Keeps what enrollment returned. The secret is written behind biometrics. */
export async function saveTrustedDevice({
  deviceId,
  deviceSecret,
  prompt,
}: {
  deviceId: string;
  deviceSecret: string;
  prompt: string;
}): Promise<void> {
  await SecureStore.setItemAsync(DEVICE_SECRET_KEY, deviceSecret, {
    requireAuthentication: true,
    authenticationPrompt: prompt,
  });
  await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId);
}

/** Forgets this phone's trust locally (the gateway side is removed separately). */
export async function forgetTrustedDevice(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(DEVICE_SECRET_KEY).catch(() => undefined),
    SecureStore.deleteItemAsync(DEVICE_ID_KEY).catch(() => undefined),
  ]);
}
