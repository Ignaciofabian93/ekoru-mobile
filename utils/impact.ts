import type { MaterialBreakdown } from "@/features/marketplace/types";

export interface CompositionRow {
  key: string;
  label: string;
  percentage: number;
}

/** The API's localized label, else the enum key made readable: "ELECTRONIC_PARTS" → "Electronic parts". */
function materialLabel({ materialType, materialTypeLabel }: MaterialBreakdown): string {
  if (materialTypeLabel) return materialTypeLabel;
  const words = materialType.replace(/_/g, " ").trim().toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : materialType;
}

/** Share of the composition, 0–100; absolute units count against the sum of them all. */
function materialPercentage(material: MaterialBreakdown, all: MaterialBreakdown[]): number {
  const quantity = material.quantity ?? 0;
  if (material.unit === "percentage") return clampPercent(quantity);
  const total = all.reduce((sum, m) => sum + (m.quantity ?? 0), 0);
  return total > 0 ? clampPercent((quantity / total) * 100) : 0;
}

const clampPercent = (value: number): number => (Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value)));

/** A product's materials ready to list, largest share first. */
export function compositionRows(materials?: MaterialBreakdown[] | null): CompositionRow[] {
  const all = materials ?? [];
  return all
    .map((material) => ({
      key: material.materialType,
      label: materialLabel(material),
      percentage: Math.round(materialPercentage(material, all)),
    }))
    .sort((a, b) => b.percentage - a.percentage);
}
