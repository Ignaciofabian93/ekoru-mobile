import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { iconTileIconSize, iconTileSizeClass, type IconTileSize } from "@/design/iconTile";
import { colors, type Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import type { LucideIcon } from "lucide-react-native";

interface IconTileProps {
  icon: LucideIcon;
  tone?: Tone;
  size?: IconTileSize;
  className?: string;
}

/** A decorative icon on the soft gradient. */
export default function IconTile({ icon: Icon, tone, size = "md", className }: IconTileProps) {
  return (
    <SoftGradient
      tone={tone}
      className={cn("flex shrink-0 items-center justify-center", iconTileSizeClass[size], className)}
    >
      <Icon size={iconTileIconSize[size]} strokeWidth={1.75} color={colors.white} />
    </SoftGradient>
  );
}
