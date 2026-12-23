import { IMAGES_PUBLIC_BASE_URL } from "@/config/endpoints";

export function resolveImageUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http")) return url;
  const key = url.startsWith("/") ? url.slice(1) : url;
  return `${IMAGES_PUBLIC_BASE_URL}/${key}`;
}
