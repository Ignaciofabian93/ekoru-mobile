const { getSentryExpoConfig } = require("@sentry/react-native/metro");
const { withNativeWind } = require("nativewind/metro");

// NativeWind sizes 1rem as 14px by default; 16 matches the web.
const config = withNativeWind(getSentryExpoConfig(__dirname), { input: "./global.css", inlineRem: 16 });
const { resolveRequest } = config.resolver;

// Sentry 8.28 looks for a file expo-router no longer has, and works without it; newer versions don't ask for it.
config.resolver.resolveRequest = (context, moduleName, platform) =>
  moduleName === "expo-router/build/global-state/router-store"
    ? { type: "empty" }
    : resolveRequest(context, moduleName, platform);

module.exports = config;
