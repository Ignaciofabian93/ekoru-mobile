import { createMMKV } from "react-native-mmkv";

/** For plain settings: the key ships in the app, so tokens go to expo-secure-store. */
export const storage = createMMKV({
  id: "ekoru-app-storage",
  encryptionKey: "ekoru-mmkv-2024-k9x#mP2qLz8@wRnQ",
  encryptionType: "AES-256",
  mode: "single-process",
});

/** Strings, numbers and booleans go as they are; the rest, as JSON. */
export function storageSet<T>(key: string, value: T): void {
  if (typeof value === "string") {
    storage.set(key, value);
  } else if (typeof value === "number") {
    storage.set(key, value);
  } else if (typeof value === "boolean") {
    storage.set(key, value);
  } else {
    storage.set(key, JSON.stringify(value));
  }
}

/** Null when the key doesn't exist. */
export function storageGet<T>(key: string): T | null {
  if (!storage.contains(key)) return null;

  const str = storage.getString(key);
  if (str === undefined) {
    const num = storage.getNumber(key);
    if (num !== undefined) return num as T;

    const bool = storage.getBoolean(key);
    if (bool !== undefined) return bool as T;

    return null;
  }

  try {
    return JSON.parse(str) as T;
  } catch {
    return str as T;
  }
}
