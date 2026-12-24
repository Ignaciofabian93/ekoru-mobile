import PhotoViewer from "@/components/Overlays/PhotoViewer/PhotoViewer";
import Avatar from "@/components/Primitives/Avatar/Avatar";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { gradients } from "@/design/tokens";
import useProfileData from "@/hooks/useProfileData";
import type { SellerLike } from "@/types/user";
import { LinearGradient } from "expo-linear-gradient";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, View } from "react-native";

const PlainCover = () => (
  <LinearGradient
    colors={gradients.ocean}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    className="flex size-full items-center justify-center"
  >
    <Image
      source={require("@/assets/images/logo.png")}
      className="h-15 w-30 opacity-25"
      resizeMode="contain"
    />
  </LinearGradient>
);

interface ProfileCoverProps {
  seller: SellerLike;
  /** Over the cover and over the photo, e.g. the buttons that change them. */
  coverAction?: ReactNode;
  photoAction?: ReactNode;
}

/** A seller's cover, with their photo or logo on its edge. The photo opens in full. */
export default function ProfileCover({ seller, coverAction, photoAction }: ProfileCoverProps) {
  const { t } = useTranslation();
  const { cover, image, initials, name } = useProfileData(seller);
  const [isPhotoOpen, setPhotoOpen] = useState(false);

  return (
    <View className="flex flex-col items-center">
      <View className="h-50 w-full">
        <RemoteImage path={cover} className="size-full" fallback={<PlainCover />} />
        {coverAction}
      </View>
      <View className="-mt-14">
        <Pressable
          onPress={() => setPhotoOpen(true)}
          disabled={!image}
          accessibilityRole="imagebutton"
          accessibilityLabel={t("seller.viewPhoto", { name })}
          className="active:opacity-90"
        >
          <Avatar image={image} initials={initials} size="xl" className="border-4 border-white bg-white" />
        </Pressable>
        {photoAction}
      </View>
      <PhotoViewer path={image} isOpen={isPhotoOpen} onClose={() => setPhotoOpen(false)} />
    </View>
  );
}
