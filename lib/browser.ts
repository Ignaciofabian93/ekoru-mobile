import * as WebBrowser from "expo-web-browser";
import { AppState } from "react-native";

/** Opens a page over the app and waits until the person comes back from it. */
export async function openBrowser(url: string): Promise<void> {
  const { type } = await WebBrowser.openBrowserAsync(url, { showTitle: true });
  // iOS answers when the page is closed, Android as soon as it opens
  if (type !== WebBrowser.WebBrowserResultType.OPENED) return;

  await new Promise<void>((resolve) => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      subscription.remove();
      resolve();
    });
  });
}
