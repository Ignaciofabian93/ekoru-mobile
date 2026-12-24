import type { SellerLike } from "@/types/user";
import {
  getBusinessProfile,
  getPersonProfile,
  getSellerCover,
  getSellerImage,
  getSellerInitials,
  getSellerLocation,
  getSellerName,
  getSellerPlace,
} from "@/utils/seller";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

/** Any seller's profile ready to render. For the signed-in one, use the `useAuthStore` selectors. */
export default function useProfileData(seller: SellerLike) {
  const { t } = useTranslation();
  const unnamed = t("seller.unnamed");
  const typeLabel = seller?.sellerType ? t(`seller.type.${seller.sellerType}`) : null;

  return useMemo(() => {
    const business = getBusinessProfile(seller);
    return {
      person: getPersonProfile(seller),
      business,
      isVerified: Boolean(seller?.isVerified),
      /** "Personal account", "Startup" or "Company". */
      typeLabel,
      name: getSellerName(seller, unnamed),
      initials: getSellerInitials(seller, unnamed),
      /** Photo or logo, as a full URL. */
      image: getSellerImage(seller),
      cover: getSellerCover(seller),
      /** Their comuna, on its own or with the address. */
      place: getSellerPlace(seller),
      location: getSellerLocation(seller),
      /** First business tag, e.g. "zeroWaste". */
      tag: business?.tags?.[0] ?? null,
    };
  }, [seller, unnamed, typeLabel]);
}
