import UploadImageCard from "@/components/Patterns/UploadImageCard/UploadImageCard";
import Badge from "@/components/Primitives/Badge/Badge";
import IconButton from "@/components/Primitives/Button/IconButton";
import { Text } from "@/components/Primitives/Text/Text";
import useImagePicker, { type ImageSource } from "@/hooks/useImagePicker";
import { Camera, Image as ImageIcon, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";
import { MAX_PHOTOS } from "../../constants/form";
import { NAMESPACE } from "../../i18n";
import type { ListingValues, StepProps } from "../../types";
import { photoUri } from "../../utils/photo";

interface PhotosStepProps extends StepProps<ListingValues> {
  max?: number;
}

export default function PhotosStep({ values, errors, set, max = MAX_PHOTOS }: PhotosStepProps) {
  const { t } = useTranslation(NAMESPACE);
  const pickImages = useImagePicker();
  const { images } = values;
  const isFull = images.length >= max;

  const add = async (source: ImageSource) => {
    const picked = await pickImages(source, {
      allowsMultipleSelection: true,
      selectionLimit: max - images.length,
    });
    if (picked.length > 0) set("images", [...images, ...picked].slice(0, max));
  };

  return (
    <>
      <View className="flex flex-row items-start justify-between gap-4">
        <Text color="secondary" className="flex-1">
          {t("photos.hint", { max })}
        </Text>
        <Text weight="semibold" color="secondary">
          {images.length}/{max}
        </Text>
      </View>

      <View className="flex flex-row gap-3">
        <UploadImageCard
          icon={ImageIcon}
          title={t("photos.gallery")}
          description={t("photos.galleryHint")}
          onPress={() => void add("library")}
          disabled={isFull}
        />
        <UploadImageCard
          icon={Camera}
          tone="cyan"
          title={t("photos.camera")}
          description={t("photos.cameraHint")}
          onPress={() => void add("camera")}
          disabled={isFull}
        />
      </View>

      {images.length > 0 ? (
        <View className="flex flex-row flex-wrap gap-2.5">
          {images.map((uri, index) => (
            <View key={uri} className="relative size-25 overflow-hidden rounded-lg">
              <Image source={{ uri: photoUri(uri) }} className="size-full" />
              {index === 0 ? (
                <Badge label={t("photos.cover")} className="absolute bottom-1.5 left-1.5" />
              ) : null}
              <IconButton
                icon={X}
                label={t("photos.remove", { index: index + 1 })}
                variant="overlay"
                size="sm"
                onPress={() =>
                  set(
                    "images",
                    images.filter((image) => image !== uri),
                  )
                }
                className="absolute top-1 right-1"
              />
            </View>
          ))}
        </View>
      ) : null}

      {errors.images ? (
        <Text size="sm" color="error" accessibilityLiveRegion="polite">
          {errors.images}
        </Text>
      ) : null}
    </>
  );
}
