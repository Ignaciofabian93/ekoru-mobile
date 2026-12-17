import "@/i18n";
import {
  Cabin_400Regular,
  Cabin_500Medium,
  Cabin_600SemiBold,
  Cabin_700Bold,
} from "@expo-google-fonts/cabin";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";
import "../global.css";

import { ApolloProvider } from "@apollo/client/react";

import Drawer from "@/components/Drawer/Drawer";
import ErrorScreen from "@/components/Feedback/ErrorScreen/ErrorScreen";
import StatusBarBackdrop from "@/components/Layout/StatusBarBackdrop";
import toastConfig from "@/components/Feedback/Toast/toastConfig";
import { DrawerProvider } from "@/context/DrawerContext";
import TermsGate from "@/features/legal/ui/TermsGate";
import { usePushNavigation } from "@/features/notifications/hooks/usePushNavigation";
import NavigationTracker from "@/features/tracking/ui/NavigationTracker";
import client from "@/lib/apollo";
import { logger } from "@/lib/logger";
import useAuthStore from "@/store/useAuthStore";
import useExploreLocationStore from "@/store/useExploreLocationStore";
import useLocationStore from "@/store/useLocationStore";
import * as Sentry from "@sentry/react-native";
import Toast from "react-native-toast-message";

Sentry.init({
  dsn: "https://05ed505b03dd01c1f1d7b6bbf4c8135c@o4511275955847168.ingest.us.sentry.io/4511275958272000",

  sendDefaultPii: true,
  enableLogs: true,

  // Session Replay — disabled in development: recording every frame in a dev
  // build is extremely CPU/memory intensive and makes the app unusably slow.
  replaysSessionSampleRate: __DEV__ ? 0 : 0.1,
  replaysOnErrorSampleRate: __DEV__ ? 0 : 1,
  integrations: __DEV__ ? [] : [Sentry.mobileReplayIntegration()],
});

// ─── Global Error Boundary ────────────────────────────────────────────────────
// Expo Router expects a named export `ErrorBoundary` from the root layout.
// Exporting a custom component here instead of re-exporting from expo-router
// gives us full control over the UI and lets us log the error.
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  logger.error("RootErrorBoundary", error, { stack: error.stack });

  return (
    <ErrorScreen
      title="Something went wrong"
      message="An unexpected error occurred. You can try again or go back to the home screen."
      onAction={retry}
      actionLabel="Try again"
      showHomeLink
    />
  );
}

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default Sentry.wrap(function RootLayout() {
  const [loaded, error] = useFonts({
    Cabin_400Regular,
    Cabin_500Medium,
    Cabin_600SemiBold,
    Cabin_700Bold,
    ...FontAwesome.font,
  });
  const isHydrated = useAuthStore((s) => s.isHydrated);

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    useAuthStore.getState().hydrate();
  }, []);

  useEffect(() => {
    useLocationStore.getState().hydrate();
    useExploreLocationStore.getState().hydrate();
  }, []);

  useEffect(() => {
    if (loaded && isHydrated) {
      SplashScreen.hideAsync();
    }
  }, [loaded, isHydrated]);

  if (!loaded || !isHydrated) {
    return null;
  }

  return <RootLayoutNav />;
});

function RootLayoutNav() {
  // A tapped push notification opens what it is about (MOB-5).
  usePushNavigation();
  return (
    <ApolloProvider client={client}>
      <DrawerProvider>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(profile)" options={{ headerShown: false }} />
          <Stack.Screen name="(marketplace)" options={{ headerShown: false }} />
          <Stack.Screen name="(stores)" options={{ headerShown: false }} />
          <Stack.Screen name="(services)" options={{ headerShown: false }} />
          <Stack.Screen name="(community)" options={{ headerShown: false }} />
          <Stack.Screen name="(blog)" options={{ headerShown: false }} />
          <Stack.Screen name="(legal)" options={{ headerShown: false }} />
          <Stack.Screen name="(contact)" options={{ headerShown: false }} />
          <Stack.Screen name="(publish)" options={{ headerShown: false }} />
          <Stack.Screen name="(deals)" options={{ headerShown: false }} />
          <Stack.Screen name="(search)" options={{ headerShown: false }} />
          <Stack.Screen name="(cart)" options={{ headerShown: false }} />
          <Stack.Screen name="product" options={{ headerShown: false }} />
          {/* These bring their own SectionHeader stack; without an entry here the
              root stack adds its default header on top of it. */}
          <Stack.Screen name="store-product" options={{ headerShown: false }} />
          <Stack.Screen name="service" options={{ headerShown: false }} />
          <Stack.Screen name="seller" options={{ headerShown: false }} />
        </Stack>
        <Drawer />
        {/* Asks a signed-in account to accept new terms (LEG-1). */}
        <TermsGate />
        {/* Dark strip + white icons behind the status bar, above the drawer. */}
        <StatusBarBackdrop />
        {/* Remembers the previous screen, for where an item view came from. */}
        <NavigationTracker />
      </DrawerProvider>
      <Toast config={toastConfig} />
    </ApolloProvider>
  );
}
