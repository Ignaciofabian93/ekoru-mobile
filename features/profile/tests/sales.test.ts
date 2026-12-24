import type { ShippingStage } from "../utils/orders";
import { nextMove, type SaleOrder } from "../utils/sales";

const mockFlags = { homeDelivery: false };
jest.mock("@/constants/features", () => ({
  isFeatureEnabled: (key: string) => key === "homeDelivery" && mockFlags.homeDelivery,
}));

const sale = (
  shippingMethod: string,
  stage?: ShippingStage,
  status: SaleOrder["status"] = "PAID",
): SaleOrder => ({
  id: "1",
  status,
  total: 1000,
  createdAt: "2026-12-01T12:00:00Z",
  shippingMethod,
  shippingStatus: stage ? { status: stage } : null,
});

describe("nextMove", () => {
  beforeEach(() => {
    mockFlags.homeDelivery = false;
  });

  it("hands a pickup over straight away, without sending it first", () => {
    expect(nextMove(sale("IN_HOUSE_PICKUP"))).toBe("DELIVERED");
    expect(nextMove(sale("IN_HOUSE_PICKUP", "PREPARING"))).toBe("DELIVERED");
  });

  it("sends a home delivery only once there is delivery", () => {
    expect(nextMove(sale("DELIVERED_TO_HOME", "PREPARING"))).toBe("DELIVERED");
    mockFlags.homeDelivery = true;
    expect(nextMove(sale("DELIVERED_TO_HOME", "PREPARING"))).toBe("SHIPPED");
    expect(nextMove(sale("IN_HOUSE_PICKUP", "PREPARING"))).toBe("DELIVERED");
  });

  it("closes an order that was already on its way", () => {
    expect(nextMove(sale("DELIVERED_TO_HOME", "SHIPPED"))).toBe("DELIVERED");
  });

  it("leaves alone what is closed or not paid", () => {
    expect(nextMove(sale("IN_HOUSE_PICKUP", "DELIVERED"))).toBeNull();
    expect(nextMove(sale("IN_HOUSE_PICKUP", "CANCELED"))).toBeNull();
    expect(nextMove(sale("IN_HOUSE_PICKUP", undefined, "PENDING_PAYMENT"))).toBeNull();
    expect(nextMove(sale("IN_HOUSE_PICKUP", "PREPARING", "REFUNDED"))).toBeNull();
  });
});
