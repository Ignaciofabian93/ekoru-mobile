import { lineName, orderStage, type Order } from "../utils/orders";

const order = (over: Partial<Order> = {}): Order => ({
  id: "1",
  status: "PAID",
  total: 10000,
  createdAt: "2026-10-20T12:00:00Z",
  shippingStatus: null,
  orderItems: [],
  ...over,
});

describe("orderStage", () => {
  it("shows cancelled and refunded orders as cancelled, whatever the shipment says", () => {
    const shipped = { status: "SHIPPED" as const };
    expect(orderStage(order({ status: "CANCELED", shippingStatus: shipped }))).toBe("CANCELED");
    expect(orderStage(order({ status: "REFUNDED", shippingStatus: shipped }))).toBe("CANCELED");
  });

  it("shows an unpaid order as awaiting payment", () => {
    expect(orderStage(order({ status: "PENDING_PAYMENT" }))).toBe("PENDING_PAYMENT");
  });

  it("follows the shipment once paid, and starts at preparing", () => {
    expect(orderStage(order())).toBe("PREPARING");
    expect(orderStage(order({ shippingStatus: { status: "DELIVERED" } }))).toBe("DELIVERED");
  });
});

describe("lineName", () => {
  it("takes the name from whichever catalogue the line came from", () => {
    const base = { id: "l", quantity: 1 };
    expect(lineName({ ...base, product: { name: "Silla" } })).toBe("Silla");
    expect(lineName({ ...base, storeProduct: { id: 3, name: "Mesa" } })).toBe("Mesa");
    expect(lineName(base)).toBeNull();
  });
});
