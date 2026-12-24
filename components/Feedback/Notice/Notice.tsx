import MainButton from "@/components/Primitives/Button/MainButton";
import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import type { Tone } from "@/design/tokens";
import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

interface NoticeProps {
  icon: LucideIcon;
  title?: string;
  description?: string;
  tone?: Tone;
  action?: { label: string; onPress: () => void };
}

/** A message that stays on the screen: what is missing, or what to expect. */
export default function Notice({ icon, title, description, tone, action }: NoticeProps) {
  return (
    <View
      accessibilityRole="alert"
      className="flex flex-row items-start gap-3 rounded-2xl border border-slate-200 bg-surface p-4"
    >
      <IconTile icon={icon} tone={tone} size="sm" />
      <View className="flex flex-1 flex-col gap-0.5 self-center">
        {title ? <Text weight="semibold">{title}</Text> : null}
        {description ? (
          <Text size="sm" color="secondary" className="leading-5">
            {description}
          </Text>
        ) : null}
        {action ? (
          <View className="mt-2 flex flex-row">
            <MainButton size="sm" text={action.label} onPress={action.onPress} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
