import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { ImagePickerAsset } from "expo-image-picker";
import { logger } from "./logger";

/** Longest side of the photos we send; the gateway keeps them smaller than this. */
const MAX_SIDE = 1600;

type Photo = Pick<ImagePickerAsset, "uri" | "width" | "height" | "mimeType">;

/** A photo at the size worth sending: a camera's weighs megabytes that the gateway throws away. */
export default async function shrinkPhoto({ uri, width, height, mimeType }: Photo): Promise<string> {
  if (Math.max(width, height) <= MAX_SIDE) return uri;

  const original = ImageManipulator.manipulate(uri);
  try {
    const photo = await original
      .resize(width > height ? { width: MAX_SIDE } : { height: MAX_SIDE })
      .renderAsync();
    // PNG keeps the see-through background of a logo
    const format = mimeType === "image/png" ? SaveFormat.PNG : SaveFormat.JPEG;
    const saved = await photo.saveAsync({ compress: 0.8, format });
    photo.release();
    return saved.uri;
  } catch (error) {
    logger.warn("[Photos] sent at its own size:", error);
    return uri;
  } finally {
    // Tens of megabytes that the garbage collector doesn't see
    original.release();
  }
}
