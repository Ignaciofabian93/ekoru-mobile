import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { Check } from "lucide-react-native";
import { View } from "react-native";

/** What a plan gives. */
export default function FeatureList({ features }: { features: string[] }) {
  return (
    <View className="flex flex-col gap-2">
      {features.map((feature) => (
        <View key={feature} className="flex flex-row items-start gap-2.5">
          <Check size={16} color={colors.primary} strokeWidth={2.5} className="mt-1" />
          <Text className="flex-1">{feature}</Text>
        </View>
      ))}
    </View>
  );
}
