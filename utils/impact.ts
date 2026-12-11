import type { MaterialBreakdown } from "@/features/marketplace/types";

/**
 * Render-ready name for a material. Prefers the backend's localized
 * `materialTypeLabel`; falls back to a humanized enum key
 * ("ELECTRONIC_COMPONENTS" → "Electronic components"). Mirrors web `utils/impact.ts`.
 */
export function materialLabel(material: MaterialBreakdown): string {
  if (material.materialTypeLabel) return material.materialTypeLabel;
  const normalized = material.materialType.replace(/_/g, " ").trim().toLowerCase();
  if (!normalized) return material.materialType;
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

/**
 * Share of the composition this material represents, 0–100. A percentage unit
 * is used as-is; absolute units are converted from the summed quantities.
 */
export function materialPercentage(material: MaterialBreakdown, all: MaterialBreakdown[]): number {
  const quantity = material.quantity ?? 0;
  if (material.unit === "percentage") return clampPercent(quantity);
  const total = all.reduce((sum, m) => sum + (m.quantity ?? 0), 0);
  if (total <= 0) return 0;
  return clampPercent((quantity / total) * 100);
}

function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/** "Ana Pérez" → "AP"; one word → its first two letters. */
export function formatInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}
