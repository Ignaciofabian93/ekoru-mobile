import { listingStatus } from "../utils/listings";

it.each([
  [{ isActive: true }, "active"],
  [{ isActive: false, soldAt: null }, "drafts"],
  [{ isActive: false, soldAt: "2026-12-20" }, "sold"],
  [{ isActive: true, soldAt: "2026-12-20" }, "sold"],
] as const)("%j is %s", (listing, status) => expect(listingStatus(listing)).toBe(status));
