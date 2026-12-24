import useAppRouter from "@/hooks/useAppRouter";
import type { NativeStackHeaderProps } from "expo-router";
import AppHeader from "./AppHeader";

/** Header of the stack screens: a back button, and the logo leads home. */
export default function StackHeader({ back, options }: NativeStackHeaderProps) {
  const router = useAppRouter();
  const canGoBack = back !== undefined && options.headerBackVisible !== false;

  return (
    <AppHeader onBack={canGoBack ? () => router.back() : undefined} onLogoPress={() => router.goToTab()} />
  );
}
