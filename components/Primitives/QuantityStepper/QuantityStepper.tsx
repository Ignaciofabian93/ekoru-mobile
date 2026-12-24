import IconButton from "@/components/Primitives/Button/IconButton";
import { Text } from "@/components/Primitives/Text/Text";
import { Minus, Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
}

export default function QuantityStepper({ value, onChange, max = Infinity }: QuantityStepperProps) {
  const { t } = useTranslation();

  return (
    <View className="flex flex-row items-center gap-2">
      <IconButton
        icon={Minus}
        label={t("common.decrease")}
        variant="outline"
        size="sm"
        disabled={value <= 1}
        onPress={() => onChange(value - 1)}
      />
      <Text weight="semibold" align="center" className="min-w-6" accessibilityLiveRegion="polite">
        {value}
      </Text>
      <IconButton
        icon={Plus}
        label={t("common.increase")}
        variant="outline"
        size="sm"
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
      />
    </View>
  );
}
