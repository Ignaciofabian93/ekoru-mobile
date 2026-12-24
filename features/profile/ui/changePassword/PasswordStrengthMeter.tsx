import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { tones, type Tone } from "@/design/tokens";
import { Bean, Sprout, TreePalm, TreePine, type LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "./i18n";

/** From the weakest to the strongest. */
const LEVELS: { name: string; tone: Tone; icon: LucideIcon; iconSize: number }[] = [
  { name: "seed", tone: "red", icon: Bean, iconSize: 14 },
  { name: "sprout", tone: "orange", icon: Sprout, iconSize: 18 },
  { name: "sapling", tone: "amber", icon: TreePalm, iconSize: 20 },
  { name: "tree", tone: "sage", icon: TreePine, iconSize: 22 },
];

/** Index in LEVELS. */
function getStrength(password: string): number {
  const checks = [
    password.length >= 6,
    password.length >= 10,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  if (score === 0) return 0;
  if (score <= 2) return 1;
  return score === 3 ? 2 : 3;
}

export default function PasswordStrengthMeter({ password }: { password: string }) {
  const { t } = useTranslation(NAMESPACE);
  if (!password) return null;

  const strength = getStrength(password);
  const { name, tone, icon: Icon, iconSize } = LEVELS[strength];

  return (
    <View className="flex flex-col gap-1.5">
      <View className="flex flex-row gap-1">
        {LEVELS.map((level, index) =>
          index <= strength ? (
            <SoftGradient key={level.name} tone={tone} className="h-1.5 flex-1 rounded-full border-0" />
          ) : (
            <View key={level.name} className="h-1.5 flex-1 rounded-full bg-border-strong" />
          ),
        )}
      </View>
      <View className="flex flex-row items-center gap-1.5">
        <Icon size={iconSize} color={tones[tone]} strokeWidth={1.5} />
        <Text size="sm" weight="medium" style={{ color: tones[tone] }} accessibilityLiveRegion="polite">
          {t(`strength_${name}`)}
        </Text>
      </View>
    </View>
  );
}
