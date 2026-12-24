import "@/i18n";
import "@/lib/nativewind";
import { ApolloProvider } from "@apollo/client/react";
import {
  Cabin_400Regular,
  Cabin_500Medium,
  Cabin_600SemiBold,
  Cabin_700Bold,
} from "@expo-google-fonts/cabin";
import * as Sentry from "@sentry/react-native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import "../global.css";

import ErrorScreen from "@/components/Feedback/ErrorScreen/ErrorScreen";
import toastConfig from "@/components/Feedback/Toast/toastConfig";
import StatusBarBackdrop from "@/components/Layout/StatusBarBackdrop";
import Drawer from "@/components/Navigation/Drawer/Drawer";
import { DrawerProvider } from "@/context/DrawerContext";
import useAccountRefresh from "@/features/auth/hooks/useAccountRefresh";
import useAppLock from "@/features/auth/hooks/useAppLock";
import AppLockScreen from "@/features/auth/screens/AppLockScreen";
import TermsGate from "@/features/legal/ui/TermsGate";
import NavigationTracker from "@/features/tracking/ui/NavigationTracker";
import client from "@/lib/apollo";
import { logger, withoutPersonalData } from "@/lib/logger";
import useAuthStore from "@/store/useAuthStore";
import useExploreLocationStore from "@/store/useExploreLocationStore";

/** Not in development, where it is too slow, nor on Android, where texts show while the keyboard is open. */
const RECORDS_ERRORS = Platform.OS === "ios" && !__DEV__;

Sentry.init({
  dsn: "https://05ed505b03dd01c1f1d7b6bbf4c8135c@o4511275955847168.ingest.us.sentry.io/4511275958272000",
  beforeBreadcrumb: withoutPersonalData,
  // The iPhone's own list of requests, which doesn't go through the filter
  enableNetworkBreadcrumbs: false,

  ...(RECORDS_ERRORS && {
    replaysOnErrorSampleRate: 1,
    integrations: [
      Sentry.mobileReplayIntegration({ maskAllText: true, maskAllImages: true, maskAllVectors: true }),
    ],
  }),
});

// Stays until the fonts and the session are ready.
SplashScreen.preventAutoHideAsync();

/** What a crashed screen shows; Expo Router finds it by this name. */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  const { t } = useTranslation();
  logger.error("RootErrorBoundary", error, { stack: error.stack });

  return (
    <ErrorScreen title={t("errorScreen.crashTitle")} message={t("errorScreen.crashBody")} onRetry={retry} />
  );
}

export default Sentry.wrap(function RootLayout() {
  const [loaded, error] = useFonts({
    Cabin_400Regular,
    Cabin_500Medium,
    Cabin_600SemiBold,
    Cabin_700Bold,
  });
  const isReady = useAuthStore((state) => state.isHydrated) && loaded;

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    useAuthStore.getState().hydrate();
    useExploreLocationStore.getState().hydrate();
  }, []);

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);

  return isReady ? <RootLayoutNav /> : null;
});

function RootLayoutNav() {
  const { top } = useSafeAreaInsets();
  const isLocked = useAppLock();
  useAccountRefresh();

  return (
    <ApolloProvider client={client}>
      <DrawerProvider>
        <Stack screenOptions={{ headerShown: false }} />
        <Drawer />
        {isLocked ? <AppLockScreen /> : <TermsGate />}
        <StatusBarBackdrop />
        <NavigationTracker />
      </DrawerProvider>
      <Toast config={toastConfig} topOffset={top + 8} />
    </ApolloProvider>
  );
}
