import type { CatalogNode } from "@/hooks/useCatalog";
import {
  formatSaving,
  impactYears,
  productCategoryNames,
  savingBars,
  type ImpactCategory,
} from "../utils/impact";

const CATEGORIES: ImpactCategory[] = [
  { productCategoryId: 1, itemCount: 2, co2SavingsKG: 40, waterSavingsLT: 100 },
  { productCategoryId: 2, itemCount: 1, co2SavingsKG: 10, waterSavingsLT: 400 },
];

describe("savingBars", () => {
  it("measures each one against the highest", () => {
    const percents = (metric: "co2" | "water") =>
      savingBars(CATEGORIES, metric).map(({ percent }) => percent);
    expect(percents("co2")).toEqual([100, 25]);
    expect(percents("water")).toEqual([25, 100]);
  });

  it("draws empty bars when nothing was measured", () => {
    const [bar] = savingBars([{ itemCount: 1, co2SavingsKG: 0, waterSavingsLT: 0 }], "co2");
    expect(bar.percent).toBe(0);
  });
});

it("always offers the current year, newest first", () => {
  expect(impactYears([], 2026)).toEqual([2026]);
  expect(impactYears([2024, 2025], 2026)).toEqual([2026, 2025, 2024]);
  expect(impactYears([2026, 2025], 2026)).toEqual([2026, 2025]);
});

it("rounds the water to whole liters", () => {
  expect(formatSaving("co2", 148.44)).toBe("148,4 kg");
  expect(formatSaving("water", 3820.4)).toBe("3.820 L");
});

it("names the product categories, two levels below the departments", () => {
  const node = (id: number, name: string, children?: CatalogNode[]): CatalogNode => ({
    id,
    name,
    href: "/",
    children,
  });
  const catalog = [node(1, "Hogar", [node(1, "Cocina", [node(7, "Hervidores")])]), node(2, "Vacío")];
  expect([...productCategoryNames(catalog)]).toEqual([[7, "Hervidores"]]);
});
