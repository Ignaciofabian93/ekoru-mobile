import { useBusinessProfile } from "@/hooks/useProfileData";
import type { Seller } from "@/types/user";
import { formatInitials } from "@/utils/impact";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

export type BusinessCardType = "store" | "provider";

interface UseBusinessCardArgs {
  cardType: BusinessCardType;
  business: Seller;
  count?: number;
}

export default function useBusinessCard({ cardType, business, count }: UseBusinessCardArgs) {
  const { t } = useTranslation(NAMESPACE);
  const [coverFailed, setCoverFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const { isVerified, county } = business;
  const { coverImage, logo, tags, businessName, description } = useBusinessProfile(business);
  const name = businessName?.trim() || t("meta.noBusinessName");

  const tagKey = tags?.[0] ? `businessTag.${tags[0]}` : null;
  const tag = tagKey && t(tagKey) !== tagKey ? t(tagKey) : null;

  const countKind = cardType === "store" ? "products" : "services";
  const countLabel =
    typeof count === "number"
      ? t(`count.${countKind}${count === 1 ? "One" : "Other"}`, { value: String(count) })
      : null;

  return {
    name,
    initials: formatInitials(name),
    description: description?.trim() ?? "",
    location: county?.county || null,
    isVerified,
    tag,
    countLabel,
    ctaLabel: t(`cta.${cardType}`),
    verifiedLabel: t("badges.verified"),
    coverUri: coverFailed ? undefined : coverImage,
    logoUri: logoFailed ? undefined : logo,
    onCoverError: () => setCoverFailed(true),
    onLogoError: () => setLogoFailed(true),
  };
}
