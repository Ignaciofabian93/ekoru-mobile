import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import clsx from "clsx";
import { Check } from "lucide-react-native";
import { Pressable, View } from "react-native";

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
}

const boxClass = "mt-px flex size-5.5 shrink-0 items-center justify-center rounded-[5px]";

export default function Checkbox({ checked, onCheckedChange, label }: CheckboxProps) {
  return (
    <Pressable
      onPress={() => onCheckedChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      hitSlop={8}
      className="flex flex-row items-start gap-3 active:opacity-70"
    >
      {checked ? (
        <SoftGradient className={boxClass}>
          <Check size={16} color={colors.white} strokeWidth={3} />
        </SoftGradient>
      ) : (
        <View className={clsx(boxClass, "border-2 border-input-border bg-surface")} />
      )}
      {label ? (
        <Text size="sm" weight="medium" className="flex-1">
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}
