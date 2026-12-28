import PhotoViewer from "@/components/Overlays/PhotoViewer/PhotoViewer";
import Avatar from "@/components/Primitives/Avatar/Avatar";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { heroFrameClass, useCoverSize } from "@/design/hero";
import useProfileData from "@/hooks/useProfileData";
import type { SellerLike } from "@/types/user";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, View } from "react-native";

/** For those who have no cover, as on the web. */
const WALLPAPER = require("@/assets/images/wallpaper-2.jpg");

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
  const size = useCoverSize();
  const [isPhotoOpen, setPhotoOpen] = useState(false);

  return (
    <View className="flex flex-col items-center">
      <View className={heroFrameClass} style={size}>
        <RemoteImage
          path={cover}
          className="size-full"
          fallback={<Image source={WALLPAPER} resizeMode="cover" className="size-full" />}
        />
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
