import { IMAGES_PUBLIC_BASE_URL } from "@/config/endpoints";

/**
 * Turns a stored R2 key (e.g. "product/<uuid>/<uuid>.webp") into a full URL on
 * the public images bucket, as the web app's `resolveImageUrl` does. The DB
 * stores bare keys; they are not served by the API gateway. Absolute URLs are
 * returned unchanged, so it is safe on values that are already resolved.
 */
export function resolveImageUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http")) return url;
  const key = url.startsWith("/") ? url.slice(1) : url;
  return `${IMAGES_PUBLIC_BASE_URL}/${key}`;
}
