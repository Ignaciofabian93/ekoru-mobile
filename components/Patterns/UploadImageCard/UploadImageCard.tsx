import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import type { Tone } from "@/design/tokens";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react-native";
import { Pressable } from "react-native";

interface UploadImageCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: Tone;
  onPress: () => void;
  disabled?: boolean;
}

/** One way to add an image; goes in a row next to the others. */
export default function UploadImageCard({
  icon,
  title,
  description,
  tone,
  onPress,
  disabled = false,
}: UploadImageCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={clsx(
        "flex flex-1 flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-surface px-3 py-5",
        disabled ? "opacity-50" : "active:bg-surface-active",
      )}
    >
      <IconTile icon={icon} tone={tone} size="lg" className="mb-1" />
      <Text weight="semibold" align="center">
        {title}
      </Text>
      <Text size="sm" color="secondary" align="center" className="leading-4.5">
        {description}
      </Text>
    </Pressable>
  );
}
