import * as ImagePicker from "expo-image-picker";
import { useTranslation } from "react-i18next";

import shrinkPhoto from "@/lib/shrinkPhoto";
import { showError } from "@/lib/toast";

/** `auto` is the camera, or the library for those who didn't allow it. */
export type ImageSource = "library" | "camera" | "auto";

/** Opens the photo library or the camera; gives the photos picked, or none when cancelled. */
export default function useImagePicker() {
  const { t } = useTranslation();

  return async (source: ImageSource, options?: ImagePicker.ImagePickerOptions): Promise<string[]> => {
    // The camera throws without permission; the library needs none.
    const canShoot = source !== "library" && (await ImagePicker.requestCameraPermissionsAsync()).granted;
    if (source === "camera" && !canShoot) {
      showError({ title: t("camera.deniedTitle"), message: t("camera.deniedBody") });
      return [];
    }
    const launch = canShoot ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
    const { assets } = await launch({ mediaTypes: ["images"], quality: 0.8, ...options });
    const photos: string[] = [];
    // One at a time: several full-size photos at once can fill the memory of a small phone
    for (const asset of assets ?? []) photos.push(await shrinkPhoto(asset));
    return photos;
  };
}
