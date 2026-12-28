import useAppRouter from "@/hooks/useAppRouter";
import type { NativeStackHeaderProps } from "expo-router";
import AppHeader from "./AppHeader";

/** Header of the stack screens: a back button, and the logo leads home. */
export default function StackHeader({ back, options, route }: NativeStackHeaderProps) {
  const router = useAppRouter();
  const canGoBack = back !== undefined && options.headerBackVisible !== false;
  // Only the results of a search have it.
  const { q } = (route.params ?? {}) as { q?: string };

  return (
    <AppHeader
      onBack={canGoBack ? () => router.back() : undefined}
      onLogoPress={() => router.goToTab()}
      searchTerm={q}
    />
  );
}
