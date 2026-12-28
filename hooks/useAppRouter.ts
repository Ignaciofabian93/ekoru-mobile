import { useRouter, type Href } from "expo-router";
import { NavigationContext } from "expo-router/react-navigation";
import { useContext, useMemo, useTransition } from "react";

/** App-wide navigation. The transitions keep Fabric from crashing ("View already has a parent"). */
export default function useAppRouter() {
  const router = useRouter();
  const screen = useContext(NavigationContext);
  const [, startTransition] = useTransition();

  return useMemo(() => {
    const run = (action: () => void, onTransition?: () => void) =>
      startTransition(() => {
        onTransition?.();
        action();
      });

    return {
      navigate: (href: Href, onTransition?: () => void) => run(() => router.push(href), onTransition),
      /** Leaves no history entry: for sign-in and sign-out. */
      replace: (href: Href, onTransition?: () => void) => run(() => router.replace(href), onTransition),
      /** Goes back to a page open below; if it isn't, it takes this one's place. */
      dismissTo: (href: Href, onTransition?: () => void) => run(() => router.dismissTo(href), onTransition),
      /** Changes the parameters of the page they are on, without another one on top. */
      setParams: (params: Record<string, string>) => run(() => router.setParams(params)),
      /** To the home or another tab: they stay open below every screen, and pushing them stacks them twice. */
      goToTab: (tab: Href = "/(tabs)", onTransition?: () => void) =>
        run(() => (router.canDismiss() ? router.dismissTo(tab) : router.navigate(tab)), onTransition),
      /** Goes back, or to `fallback` when there is no history. */
      back: (fallback: Href = "/(tabs)", onTransition?: () => void) =>
        run(() => {
          // Whoever left while the form was saving isn't taken back twice
          if (screen && !screen.isFocused()) return;
          if (router.canGoBack()) router.back();
          else router.replace(fallback);
        }, onTransition),
    };
  }, [router, screen]);
}
