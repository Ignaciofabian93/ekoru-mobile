import { useIsWriting } from "@/components/Layout";
import { Stack } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Holds a thread above its text box. While writing on Android, it takes the room of the app's header. */
export default function ThreadFrame({ children }: { children: ReactNode }) {
  const { top } = useSafeAreaInsets();
  const isWriting = useIsWriting();

  return (
    <View className="flex-1" style={{ paddingTop: isWriting ? top : 0 }}>
      <Stack.Screen options={{ headerShown: !isWriting }} />
      {children}
    </View>
  );
}
