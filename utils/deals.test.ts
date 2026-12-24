import { isDealWaiting } from "./deals";

describe("isDealWaiting", () => {
  it("leaves a request to whoever sells", () => {
    expect(isDealWaiting({ status: "PROPOSED" }, "seller")).toBe(true);
    expect(isDealWaiting({ status: "PROPOSED" }, "buyer")).toBe(false);
  });

  it("asks each side to confirm the hand-over, once", () => {
    const deal = { status: "ACCEPTED", buyerConfirmedAt: "2026-12-01T10:00:00Z" } as const;
    expect(isDealWaiting(deal, "seller")).toBe(true);
    expect(isDealWaiting(deal, "buyer")).toBe(false);
  });

  it("is over when it is closed or under review", () => {
    const statuses = ["COMPLETED", "DISPUTED", "EXPIRED", "CANCELLED", "DECLINED"] as const;
    expect(statuses.filter((status) => isDealWaiting({ status }, "seller"))).toEqual([]);
  });
});
