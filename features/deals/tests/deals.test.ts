import type { Deal } from "../types";
import { dealCash, exchangeCash, firstSide, isOpenDeal } from "../utils";

describe("exchangeCash", () => {
  it("asks for cash only from the gap the server sets", () => {
    expect(exchangeCash(20_000, 16_000, 5000)).toBeNull();
    expect(exchangeCash(20_000, 15_000, 5000)).toEqual({ amount: 5000, iPay: true });
    expect(exchangeCash(10_000, 18_000, 5000)).toEqual({ amount: 8000, iPay: false });
    expect(exchangeCash(10_000, 10_000, 0)).toBeNull();
  });
});

describe("dealCash", () => {
  const deal = { compensationAmount: 8000, compensationPayerId: "ana" } as Deal;

  it("tells who brings it, and who has to say it arrived", () => {
    expect(dealCash(deal, "ana")).toMatchObject({ iPay: true, needsMyWord: false });
    expect(dealCash(deal, "leo")).toMatchObject({ iPay: false, needsMyWord: true });
    expect(dealCash({ ...deal, compensationAmount: 0 }, "ana")).toBeNull();
  });
});

describe("isOpenDeal", () => {
  it("is open while it holds the products", () => {
    const statuses = ["PROPOSED", "ACCEPTED", "DISPUTED", "COMPLETED", "DECLINED"] as const;
    const open = statuses.filter((status) => isOpenDeal({ status }));
    expect(open).toEqual(["PROPOSED", "ACCEPTED", "DISPUTED"]);
  });
});

describe("firstSide", () => {
  const side = (count: number, waiting = 0) => ({ deals: Array(count).fill({}), waiting });

  it("opens where something waits for the viewer, however many there are on the other side", () => {
    expect(firstSide({ buyer: side(5), seller: side(1, 1) })).toBe("seller");
    expect(firstSide({ buyer: side(1, 1), seller: side(5) })).toBe("buyer");
  });

  it("opens the side with more deals when both or none wait", () => {
    expect(firstSide({ buyer: side(1), seller: side(2) })).toBe("seller");
    expect(firstSide({ buyer: side(3, 1), seller: side(2, 2) })).toBe("buyer");
    expect(firstSide({ buyer: side(0), seller: side(0) })).toBe("buyer");
  });
});
