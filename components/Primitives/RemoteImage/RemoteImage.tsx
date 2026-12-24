import { colors } from "@/design/tokens";
import useImageSource from "@/hooks/useImageSource";
import { cn } from "@/utils/cn";
import { ImageOff, type LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Image, View, type ImageProps } from "react-native";

interface RemoteImageProps extends Omit<ImageProps, "source" | "onError"> {
  /** A stored path or a full URL. */
  path?: string | null;
  /** Shown while there is no image to show; an icon by default. */
  fallback?: ReactNode;
  fallbackIcon?: LucideIcon;
  fallbackIconSize?: number;
}

/** An image from storage, with a placeholder when it is missing or fails to load. */
export default function RemoteImage({
  path,
  fallback,
  fallbackIcon: FallbackIcon = ImageOff,
  fallbackIconSize = 28,
  className,
  ...props
}: RemoteImageProps) {
  const { uri, onError } = useImageSource(path);

  if (uri) {
    return <Image source={{ uri }} resizeMode="cover" onError={onError} className={className} {...props} />;
  }
  if (fallback !== undefined) return <>{fallback}</>;

  return (
    <View className={cn("flex items-center justify-center bg-background-tertiary", className)}>
      <FallbackIcon size={fallbackIconSize} strokeWidth={1.5} color={colors.foregroundTertiary} />
    </View>
  );
}
