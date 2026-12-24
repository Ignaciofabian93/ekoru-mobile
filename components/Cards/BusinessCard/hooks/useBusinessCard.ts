import { useTranslation } from "react-i18next";

import useProfileData from "@/hooks/useProfileData";
import type { PublicSeller } from "@/types/user";
import { cleanText, formatInitials } from "@/utils/formatters";
import { NAMESPACE } from "../i18n";

export type BusinessCardType = "store" | "provider";

export interface UseBusinessCardArgs {
  cardType: BusinessCardType;
  business: PublicSeller;
  /** How many items it has published, products and services together. */
  count?: number;
}

export default function useBusinessCard({ cardType, business: seller, count }: UseBusinessCardArgs) {
  const { t } = useTranslation(NAMESPACE);
  const { business, cover, image, place, tag, isVerified } = useProfileData(seller);
  const name = cleanText(business?.businessName) ?? t("meta.noBusinessName");

  // `t` echoes the key of a tag the app doesn't know yet.
  const tagKey = tag && `businessTag.${tag}`;
  const tagLabel = tagKey && t(tagKey);

  return {
    name,
    initials: formatInitials(name),
    description: cleanText(business?.description) ?? "",
    location: place,
    isVerified,
    tag: tagLabel === tagKey ? null : tagLabel,
    countLabel: count === undefined ? null : t("published", { count }),
    ctaLabel: t(`cta.${cardType}`),
    verifiedLabel: t("badges.verified"),
    cover,
    logo: image,
  };
}
