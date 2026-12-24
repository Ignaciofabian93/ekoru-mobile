import { Text } from "@/components/Primitives/Text/Text";
import clsx from "clsx";
import { View } from "react-native";

export interface DetailRow {
  label: string;
  value: string;
}

/** Label and value pairs, split by hairlines. */
export default function DetailRows({ rows }: { rows: DetailRow[] }) {
  return (
    <View className="flex flex-col">
      {rows.map(({ label, value }, index) => (
        <View
          key={`${label}-${index}`}
          className={clsx(
            "flex flex-row items-start justify-between gap-4 py-2.5",
            index > 0 && "border-t border-slate-200",
          )}
        >
          <Text size="sm" color="secondary" className="shrink-0">
            {label}
          </Text>
          <Text size="sm" weight="semibold" align="right" className="shrink">
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}
