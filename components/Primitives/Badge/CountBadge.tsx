import { Text } from "@/components/Primitives/Text/Text";
import { cn } from "@/utils/cn";
import { View } from "react-native";

const MAX_COUNT = 99;

/** How many things wait behind an icon, on its corner. */
export default function CountBadge({ count, className }: { count: string | number; className?: string }) {
  return (
    <View
      pointerEvents="none"
      className={cn(
        "absolute flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-secondary-dark px-1",
        className,
      )}
    >
      <Text size="xs" weight="bold" color="white" allowFontScaling={false} className="leading-3.5">
        {typeof count === "number" && count > MAX_COUNT ? `${MAX_COUNT}+` : count}
      </Text>
    </View>
  );
}
