import type { BusinessProfile, PersonProfile, Seller, SellerLike } from "@/types/user";
import { cleanText, formatInitials } from "./formatters";
import { resolveImageUrl } from "./resolveImage";

type ProfileLike = NonNullable<SellerLike>["profile"];

export const isPersonProfile = (profile: ProfileLike): profile is PersonProfile =>
  profile?.__typename === "PersonProfile";

const isBusinessProfile = (profile: ProfileLike): profile is BusinessProfile =>
  profile?.__typename === "BusinessProfile";

export const getPersonProfile = (seller: SellerLike): PersonProfile | null =>
  isPersonProfile(seller?.profile) ? seller.profile : null;

export const getBusinessProfile = (seller: SellerLike): BusinessProfile | null =>
  isBusinessProfile(seller?.profile) ? seller.profile : null;

/** Display name, else first and last name, else business name. */
export function getSellerName(seller: SellerLike, fallback = ""): string {
  const person = getPersonProfile(seller);
  const name = person
    ? (cleanText(person.displayName) ?? [person.firstName, person.lastName].filter(Boolean).join(" "))
    : getBusinessProfile(seller)?.businessName;
  return cleanText(name) ?? fallback;
}

export const getSellerInitials = (seller: SellerLike, fallback = ""): string =>
  formatInitials(getSellerName(seller, fallback));

/** The person's photo or the business logo. */
export const getSellerImage = (seller: SellerLike): string | undefined =>
  resolveImageUrl(getPersonProfile(seller)?.profileImage ?? getBusinessProfile(seller)?.logo);

export const getSellerCover = (seller: SellerLike): string | undefined =>
  resolveImageUrl(seller?.profile?.coverImage);

/** Their comuna, or the region while they haven't said which. */
export const getSellerPlace = (seller: SellerLike): string | null =>
  seller?.county?.county ?? seller?.region?.region ?? null;

/** "Providencia · Av. Italia 1234" */
export const getSellerLocation = (seller: SellerLike): string =>
  [getSellerPlace(seller), seller?.address].filter(Boolean).join(" · ");

/** Search leaves out the listings of sellers without a country, region, city and county. */
export const hasFullLocation = (seller: Seller): boolean =>
  Boolean(seller.country && seller.region && seller.city && seller.county);
