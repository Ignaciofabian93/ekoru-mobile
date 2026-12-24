import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { avatarSizeClass, avatarTextSize, type AvatarSize } from "@/design/avatar";
import type { Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import { View } from "react-native";

interface AvatarProps {
  image?: string | null;
  initials: string;
  size?: AvatarSize;
  tone?: Tone;
  className?: string;
}

/** A seller's photo or logo, else their initials. `useProfileData` gives both. */
export default function Avatar({ image, initials, size = "sm", tone, className }: AvatarProps) {
  return (
    <View className={cn("shrink-0 overflow-hidden rounded-full", avatarSizeClass[size], className)}>
      <RemoteImage
        path={image}
        className="size-full"
        fallback={
          <SoftGradient tone={tone} className="flex size-full items-center justify-center border-0">
            <Text size={avatarTextSize[size]} weight="bold" color="white" allowFontScaling={false}>
              {initials}
            </Text>
          </SoftGradient>
        }
      />
    </View>
  );
}
