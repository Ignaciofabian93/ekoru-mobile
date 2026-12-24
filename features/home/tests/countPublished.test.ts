import countPublished from "../utils/countPublished";

describe("countPublished", () => {
  it("adds the products and services of a mixed business", () => {
    const totals = countPublished({
      getStoreSellers: [
        { sellerId: "store", productCount: 3 },
        { sellerId: "mixed", productCount: 4 },
      ],
      getServiceProviders: [
        { sellerId: "mixed", serviceCount: 2 },
        { sellerId: "provider", serviceCount: 1 },
      ],
    });

    expect(totals).toEqual({ store: 3, mixed: 6, provider: 1 });
  });

  it("has no totals until the counts load", () => {
    expect(countPublished(undefined)).toEqual({});
  });
});
