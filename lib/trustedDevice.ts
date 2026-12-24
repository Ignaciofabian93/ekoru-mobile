import * as SecureStore from "expo-secure-store";

// Trust for biometric sign-in: the secret sits behind the fingerprint or face (docs/authentication.md).

const DEVICE_ID_KEY = "trusted_device_id";
const DEVICE_SECRET_KEY = "trusted_device_secret";

/** What reading the secret came to. */
type SecretRead =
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
