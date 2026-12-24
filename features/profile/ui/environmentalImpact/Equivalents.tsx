import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors, gradients } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { Globe } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { METRIC_NAMES, METRICS, type ImpactYear } from "../../utils/impact";
import { NAMESPACE } from "./i18n";

/** What the savings amount to, in the words set in the admin panel. */
export default function Equivalents({ impact }: { impact: ImpactYear }) {
  const { t } = useTranslation(NAMESPACE);
  const lines = METRIC_NAMES.flatMap((metric) => {
    const { icon, messages } = METRICS[metric];
    return impact[messages].map((text) => ({ icon, text }));
  });

  if (lines.length === 0) return null;

  return (
    <LinearGradient
      colors={gradients.forest}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="flex flex-col gap-4 overflow-hidden rounded-2xl p-4"
    >
      <View className="absolute -top-10 -right-10 size-37.5 rounded-full bg-white/7" />
      <View className="flex flex-row items-center gap-2">
        <Globe size={18} color={colors.white} strokeWidth={1.75} />
        <Title level="h2" size="h6" weight="semibold" color="white">
          {t("equivalents")}
        </Title>
      </View>
      <View className="flex flex-col gap-2.5">
        {lines.map(({ icon: Icon, text }) => (
          <View key={text} className="flex flex-row items-center gap-3">
            <Icon size={18} color={colors.white} strokeWidth={1.75} />
            <Text size="sm" color="white" className="flex-1 leading-5">
              {text}
            </Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}
