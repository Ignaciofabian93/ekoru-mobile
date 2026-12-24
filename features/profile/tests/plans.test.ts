import { getPlanChange, getPlans, getSaving, type Membership, type PlanKey } from "../utils/plans";

const membership = (
  id: number,
  membershipType: PlanKey,
  durationMonths: number,
  price: number | null,
  name: string | null = membershipType,
): Membership => ({
  id,
  membershipType,
  durationMonths,
  pricing: price === null ? null : { price, currency: "CLP" },
  translation: name === null ? null : { name, description: ["Insignias"] },
});

const nameOf = (key: PlanKey) => `name of ${key}`;

describe("getPlans", () => {
  it("groups the catalogue by plan, lowest first, with its shortest term first", () => {
    const plans = getPlans(
      [
        membership(5, "ADVANCED", 12, 80000),
        membership(3, "BASIC", 12, 30000),
        membership(1, "FREEMIUM", 12, 0),
        membership(2, "BASIC", 1, 3000),
        membership(4, "ADVANCED", 1, 8000),
      ],
      nameOf,
    );

    expect(plans.map(({ key }) => key)).toEqual(["FREEMIUM", "BASIC", "ADVANCED"]);
    expect(plans[1].terms).toEqual([
      { id: 2, months: 1, price: 3000, currency: "CLP" },
      { id: 3, months: 12, price: 30000, currency: "CLP" },
    ]);
  });

  it("leaves out the terms without a price in the seller's country", () => {
    const [plan] = getPlans([membership(2, "BASIC", 1, null)], nameOf);
    expect(plan.terms).toEqual([]);
  });

  it("names the plans the catalogue hasn't translated", () => {
    const [plan] = getPlans([membership(2, "BASIC", 1, 3000, null)], nameOf);
    expect(plan).toMatchObject({ label: "name of BASIC", features: [] });
  });
});

describe("getPlanChange", () => {
  const paid = { plan: "BASIC", endDate: "2027-01-31" } as const;
  const free = { plan: "FREEMIUM", endDate: null } as const;

  it.each([
    ["a paid plan from the free one", "BASIC", free, "start"],
    ["more months of the same plan", "BASIC", paid, "extend"],
    ["a higher plan", "ADVANCED", paid, "upgrade"],
    ["a lower plan, which the server rejects", "STARTUP", paid, "wait"],
    ["the free plan, which comes when the paid one ends", "FREEMIUM", paid, "wait"],
    ["the free plan on the free plan", "FREEMIUM", free, null],
    ["a plan that never ends", "BASIC", { plan: "BASIC", endDate: null }, null],
  ] as const)("%s", (_, plan, current, change) => {
    expect(getPlanChange(plan, current)).toBe(change);
  });
});

it("tells what a longer term saves each month", () => {
  const [plan] = getPlans([membership(2, "BASIC", 1, 3000), membership(3, "BASIC", 12, 30000)], nameOf);
  expect(plan.terms.map((term) => getSaving(term, plan.terms))).toEqual([0, 17]);
});
