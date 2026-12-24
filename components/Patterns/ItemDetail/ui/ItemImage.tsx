import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";

interface ItemImageProps {
  path?: string | null;
  fallbackIcon?: LucideIcon;
  /** Badges over the photo. */
  children?: ReactNode;
}

export default function ItemImage({ path, fallbackIcon, children }: ItemImageProps) {
  return (
    <View className="aspect-[4/3] w-full">
      <RemoteImage path={path} fallbackIcon={fallbackIcon} fallbackIconSize={56} className="size-full" />
      {children ? (
        <View className="absolute bottom-3 left-4 flex flex-row flex-wrap gap-1.5">{children}</View>
      ) : null}
    </View>
  );
}
