import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import type { Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";

interface SectionCardProps {
  title?: string;
  /** Under the title. */
  description?: string;
  icon?: LucideIcon;
  tone?: Tone;
  children: ReactNode;
  className?: string;
}

/** A white card that groups part of a screen. */
export default function SectionCard({
  title,
  description,
  icon,
  tone,
  children,
  className,
}: SectionCardProps) {
  return (
    <View className={cn("flex flex-col gap-4 rounded-2xl border border-slate-200 bg-surface p-4", className)}>
      {title ? (
        <View className="flex flex-row items-center gap-3">
          {icon ? <IconTile icon={icon} tone={tone} size="sm" /> : null}
          <View className="flex flex-1 flex-col gap-0.5">
            <Title level="h2" size="h6" weight="semibold">
              {title}
            </Title>
            {description ? (
              <Text size="sm" color="secondary" className="leading-5">
                {description}
              </Text>
            ) : null}
          </View>
        </View>
      ) : null}
      {children}
    </View>
  );
}
