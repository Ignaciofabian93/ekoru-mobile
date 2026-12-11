import { resolveImageUrl } from "@/features/profile/utils/resolveImage";

/** @deprecated Use `resolveImageUrl` — kept so existing screens resolve images the same way. */
export function getImageUrl(path?: string | null): string | undefined {
  return resolveImageUrl(path);
}
