// import type { BusinessType } from "@/types/enums";
import type { BusinessProfile, PersonProfile, Seller } from "@/types/user";
import { resolveImageUrl } from "@/utils/resolveImage";

export const isBusinessProfile = (
  profile: PersonProfile | BusinessProfile | null | undefined,
): profile is BusinessProfile => profile?.__typename === "BusinessProfile";

export const isPersonProfile = (
  profile: PersonProfile | BusinessProfile | null | undefined,
): profile is PersonProfile => profile?.__typename === "PersonProfile";

export const useBusinessProfile = (seller: Seller): BusinessProfile => {
  const profile = seller.profile as BusinessProfile;
  const coverImage = profile.coverImage ? resolveImageUrl(profile.coverImage) : undefined;
  const logo = profile.logo ? resolveImageUrl(profile.logo) : undefined;
  return { coverImage, logo, ...profile };
};

export const usePersonProfile = (profile: PersonProfile): PersonProfile => {
  const coverImage = profile.coverImage ? resolveImageUrl(profile.coverImage) : undefined;
  const profileImage = profile.profileImage ? resolveImageUrl(profile.profileImage) : undefined;
  return { coverImage, profileImage, ...profile };
};
