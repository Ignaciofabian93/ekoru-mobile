import { colors } from "@/design/tokens";
import { Stack } from "expo-router";

// The status bar (dark strip, white icons) comes from the root layout.
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "bold" },
        headerTitleAlign: "center",
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: "Login", headerShown: false }}
      />
      <Stack.Screen
        name="register"
        options={{ title: "Register", headerShown: false }}
      />
      <Stack.Screen
        name="forgot-password"
        options={{ title: "Forgot password", headerShown: false }}
      />
    </Stack>
  );
}
