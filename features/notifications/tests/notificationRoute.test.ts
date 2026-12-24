import { notificationRoute } from "../lib/notificationRoute";

const WEB = "https://app.ekoru.cl";
const routeOf = (type: string, actionUrl?: string, relatedId?: string) =>
  notificationRoute({ type, actionUrl, relatedId });

describe("notificationRoute", () => {
  it("opens a proposal on the side of whoever has to answer", () => {
    expect(routeOf("SALE_PROPOSAL", `${WEB}/deals`)).toBe("/(deals)?tab=seller");
    expect(routeOf("EXCHANGE_ACCEPTED", `${WEB}/deals`)).toBe("/(deals)");
  });

  it("tells a store's sale from a buyer's purchase", () => {
    expect(routeOf("ORDER_RECEIVED", `${WEB}/profile/sales`)).toBe("/(profile)/sales");
    expect(routeOf("ORDER_RECEIVED", `${WEB}/profile/orders`)).toBe("/(profile)/order-history");
  });

  it("tells a provider from their client", () => {
    expect(routeOf("BOOKING_CANCELLED", `${WEB}/profile/bookings?tab=received`)).toBe(
      "/(profile)/bookings?tab=received",
    );
    expect(routeOf("BOOKING_CANCELLED", `${WEB}/profile/bookings`)).toBe("/(profile)/bookings");
    expect(routeOf("PAYMENT_RECEIVED", `${WEB}/profile/quotes?tab=received`)).toBe(
      "/(profile)/quotes?tab=received",
    );
    expect(routeOf("PAYMENT_RECEIVED", `${WEB}/profile/quotes`)).toBe("/(profile)/quotes");
  });

  it("goes by the type when there is no link, and nowhere for an unknown one", () => {
    expect(routeOf("QUOTATION_REQUEST")).toBe("/(profile)/quotes?tab=received");
    expect(routeOf("SOMETHING_NEW")).toBeNull();
  });
});
