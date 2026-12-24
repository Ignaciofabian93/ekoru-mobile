import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { AlertCircle, CheckCircle, Info } from "lucide-react-native";
import { View } from "react-native";
import type { BaseToastProps } from "react-native-toast-message";

function ToastBase({
  text1,
  text2,
  icon,
  accentColor,
}: BaseToastProps & { icon: React.ReactNode; accentColor: string }) {
  return (
    <View
      className="flex flex-row items-center gap-3 w-[90%] px-3.5 py-3 rounded-md border-l-4 bg-surface shadow-md"
      style={{ borderLeftColor: accentColor }}
    >
      <View className="shrink-0">{icon}</View>
      <View className="flex flex-col gap-0.5 flex-1">
        {text1 && (
          <Text size="sm" weight="semibold">
            {text1}
          </Text>
        )}
        {text2 && (
          <Text size="sm" color="secondary">
            {text2}
          </Text>
        )}
      </View>
    </View>
  );
}

const toastConfig = {
  success: (props: BaseToastProps) => (
    <ToastBase
      {...props}
      accentColor={colors.success}
      icon={<CheckCircle size={20} color={colors.success} strokeWidth={2} />}
    />
  ),
  error: (props: BaseToastProps) => (
    <ToastBase
      {...props}
      accentColor={colors.danger}
      icon={<AlertCircle size={20} color={colors.danger} strokeWidth={2} />}
    />
  ),
  info: (props: BaseToastProps) => (
    <ToastBase
      {...props}
      accentColor={colors.primary}
      icon={<Info size={20} color={colors.primary} strokeWidth={2} />}
    />
  ),
};

export default toastConfig;
