import { useBusinessProfile, useHasSellerType } from "@/store/useAuthStore";
import type { ListingType } from "@/types/general";

/** What the signed-in account can publish. */
export default function useListingTypes(): ListingType[] {
  const isBusiness = useHasSellerType("STARTUP", "COMPANY");
  const businessType = useBusinessProfile()?.businessType;

  if (!isBusiness) return ["PRODUCT"];
  if (businessType === "RETAIL") return ["STORE_PRODUCT"];
  if (businessType === "SERVICES") return ["SERVICE"];
  // One whose type hasn't loaded counts as mixed, as on the web
  return ["STORE_PRODUCT", "SERVICE"];
}
