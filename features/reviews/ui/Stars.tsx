import { colors } from "@/design/tokens";
import { Star } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { NAMESPACE } from "../i18n";

const STARS = [1, 2, 3, 4, 5];

interface StarsProps {
  value: number;
  size?: number;
  /** Lets the reader choose. */
  onChange?: (value: number) => void;
}

export default function Stars({ value, size = 14, onChange }: StarsProps) {
  const { t } = useTranslation(NAMESPACE);
  const star = (n: number) => {
    const isOn = n <= Math.round(value);
    const color = isOn ? colors.accent : colors.borderStrong;
    return <Star size={size} strokeWidth={1.75} color={color} fill={isOn ? color : "transparent"} />;
  };

  if (!onChange) {
    return (
      <View
        accessible
        accessibilityLabel={t("stars", { count: value })}
        className="flex flex-row items-center gap-0.5"
      >
        {STARS.map((n) => (
          <View key={n}>{star(n)}</View>
        ))}
      </View>
    );
  }
  return (
    <View accessibilityRole="radiogroup" className="flex flex-row justify-center gap-1">
      {STARS.map((n) => (
        <Pressable
          key={n}
          onPress={() => onChange(n)}
          accessibilityRole="radio"
          accessibilityLabel={t("stars", { count: n })}
          accessibilityState={{ checked: n === value }}
          className="p-1.5 active:opacity-70"
        >
          {star(n)}
        </Pressable>
      ))}
    </View>
  );
}
