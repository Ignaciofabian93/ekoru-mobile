import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { ActivityIndicator, View } from "react-native";

/** Covers the form while its photos go up. */
export default function UploadingOverlay({ label }: { label: string }) {
  return (
    <View className="absolute inset-0 flex items-center justify-center bg-black/45 p-8">
      <View className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-10 py-8 shadow-xl">
        <ActivityIndicator color={colors.primary} size="large" />
        <Text color="secondary" align="center" accessibilityLiveRegion="polite">
          {label}
        </Text>
      </View>
    </View>
  );
}
