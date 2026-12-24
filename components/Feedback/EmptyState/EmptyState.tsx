import MainButton from "@/components/Primitives/Button/MainButton";
import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import type { Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: Tone;
  action?: { label: string; onPress: () => void };
  /** Centers in all the space left, for whole screens. */
  fill?: boolean;
  className?: string;
}

/** What a list or screen says when there is nothing to show, or it could not load. */
export default function EmptyState({
  title,
  description,
  icon,
  tone,
  action,
  fill = false,
  className,
}: EmptyStateProps) {
  return (
    <View
      className={cn("flex flex-col items-center justify-center gap-3 px-8 py-14", fill && "grow", className)}
    >
      {icon ? <IconTile icon={icon} tone={tone} size="xl" className="mb-2 rounded-full" /> : null}
      <Title level="h2" size="h5" weight="semibold" align="center">
        {title}
      </Title>
      {description ? (
        <Text size="sm" color="secondary" align="center" className="leading-5">
          {description}
        </Text>
      ) : null}
      {action ? <MainButton text={action.label} onPress={action.onPress} className="mt-2" /> : null}
    </View>
  );
}
