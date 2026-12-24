import { Text } from "@/components/Primitives/Text/Text";
import { View } from "react-native";

interface FigureRowProps {
  figures: { label: string; value: string }[];
}

/** A few figures side by side, e.g. this month's sales. */
export default function FigureRow({ figures }: FigureRowProps) {
  return (
    <View className="flex flex-row rounded-2xl border border-slate-200 bg-surface py-3">
      {figures.map(({ label, value }) => (
        <View key={label} className="flex flex-1 flex-col items-center gap-0.5 px-2">
          <Text weight="bold" color="primary" numberOfLines={1} adjustsFontSizeToFit>
            {value}
          </Text>
          <Text size="xs" color="secondary" align="center">
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}
