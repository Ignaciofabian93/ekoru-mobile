import { resolveImageUrl } from "@/utils/resolveImage";

/** Where to see a photo: one just picked is on the phone, a saved one is a key. */
export const photoUri = (image: string) => (/^[a-z]+:/i.test(image) ? image : resolveImageUrl(image));
