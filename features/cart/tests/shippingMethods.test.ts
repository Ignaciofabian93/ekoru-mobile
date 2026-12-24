import { isComingSoon, isSelectable, SHIPPING_METHODS } from "../constants/shippingMethods";

const mockFlags: Record<string, boolean> = {};
jest.mock("@/constants/features", () => ({ isFeatureEnabled: (key: string) => mockFlags[key] }));

const ids = (is: typeof isSelectable) => SHIPPING_METHODS.filter(is).map(({ id }) => id);

beforeEach(() => Object.assign(mockFlags, { homeDelivery: false, courierShipping: false }));

it("offers only the pickup without a delivery partner, and announces the rest", () => {
  expect(ids(isSelectable)).toEqual(["IN_HOUSE_PICKUP"]);
  expect(ids(isComingSoon)).toEqual(["DELIVERED_TO_HOME", "CARRIER"]);
});

it("offers each kind of delivery once its switch is on", () => {
  mockFlags.homeDelivery = true;
  expect(ids(isSelectable)).toEqual(["IN_HOUSE_PICKUP", "DELIVERED_TO_HOME"]);
  expect(ids(isComingSoon)).toEqual(["CARRIER"]);
});

it("never lets a mid-point be paid online", () => {
  Object.assign(mockFlags, { homeDelivery: true, courierShipping: true });
  expect(ids(isSelectable)).not.toContain("IN_MID_POINT_PICKUP");
});
