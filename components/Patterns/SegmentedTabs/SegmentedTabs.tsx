import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { LARGE_TEXT } from "@/design/text";
import type { Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import { Pressable, View } from "react-native";

interface SegmentedTabsProps<T extends string> {
  /** `count` tells how many things wait in a tab. */
  options: readonly { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  /** Read by screen readers when the options alone don't say what they are. */
  label?: string;
  tone?: Tone;
  className?: string;
}

export default function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  tone,
  className,
}: SegmentedTabsProps<T>) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      className={cn(
        "flex flex-row gap-1 rounded-full border border-border-light bg-surface p-1 shadow-sm",
        className,
      )}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            className="flex min-h-10 flex-1 items-center justify-center overflow-hidden rounded-full px-3 active:opacity-80"
          >
            {isSelected ? <SoftGradient tone={tone} className="absolute inset-0 rounded-full" /> : null}
            <Text
              size="sm"
              weight="semibold"
              color={isSelected ? "white" : "secondary"}
              align="center"
              numberOfLines={1}
              maxFontSizeMultiplier={LARGE_TEXT}
            >
              {option.count ? `${option.label} (${option.count})` : option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
