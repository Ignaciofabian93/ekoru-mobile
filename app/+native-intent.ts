import { toAppPath } from "@/utils/webLinks";
import { Linking, Platform } from "react-native";

/** Every link that opens the app from outside passes through here. */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (!initial || Platform.OS !== "android") return toAppPath(path);
  // The router stops waiting for the first one after 150 ms: too little for a phone busy starting the app
  return Linking.getInitialURL()
    .catch(() => null)
    .then((url) => toAppPath(url ?? path));
}
