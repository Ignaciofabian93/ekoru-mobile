import { getDialCodeByIso, splitPhoneNumber } from "@/constants/phonePrefixes";
import { UPDATE_BUSINESS_PROFILE, UPDATE_PERSON_PROFILE, UPDATE_SELLER } from "@/graphql/auth/profile";
import useAppRouter from "@/hooks/useAppRouter";
import { attempt } from "@/lib/errors";
import useAuthStore, { useBusinessProfile, usePersonProfile, useSeller } from "@/store/useAuthStore";
import type { BusinessProfile, PersonProfile, Seller } from "@/types/user";
import { toSocialLinks } from "@/utils/links";
import { pickLocation, type LocationLevel } from "@/utils/locationLevels";
import { useMutation } from "@apollo/client/react";
import { getLocales } from "expo-localization";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { BusinessFormValues } from "../ui/editProfile/BusinessInfoForm";
import type { ContactFormValues } from "../ui/editProfile/ContactForm";
import { NAMESPACE } from "../ui/editProfile/i18n";
import type { LocationFormValues } from "../ui/editProfile/LocationForm";
import type { PersonFormValues } from "../ui/editProfile/PersonInfoForm";

/** The forms of the signed-in seller's profile. */
export default function useEditProfile() {
  const { t } = useTranslation(NAMESPACE);
  const { back } = useAppRouter();
  const seller = useSeller();
  const personProfile = usePersonProfile();
  const bizProfile = useBusinessProfile();
  const refreshSeller = useAuthStore((s) => s.refreshSeller);

  const [updateSeller, { loading: savingSeller }] = useMutation<{ updateSeller: Seller }>(UPDATE_SELLER);
  const [updatePerson, { loading: savingPerson }] = useMutation<{ updatePersonProfile: PersonProfile }>(
    UPDATE_PERSON_PROFILE,
  );
  const [updateBusiness, { loading: savingBusiness }] = useMutation<{
    updateBusinessProfile: BusinessProfile;
  }>(UPDATE_BUSINESS_PROFILE);

  const [personValues, setPersonValues] = useState<PersonFormValues>({
    firstName: personProfile?.firstName ?? "",
    lastName: personProfile?.lastName ?? "",
    displayName: personProfile?.displayName ?? "",
    bio: personProfile?.bio ?? "",
    birthday: personProfile?.birthday ?? "",
    allowExchanges: personProfile?.allowExchanges ?? true,
  });

  const [bizValues, setBizValues] = useState<BusinessFormValues>({
    businessName: bizProfile?.businessName ?? "",
    description: bizProfile?.description ?? "",
    businessType: bizProfile?.businessType ?? "",
    legalBusinessName: bizProfile?.legalBusinessName ?? "",
    taxId: bizProfile?.taxId ?? "",
    businessStartDate: bizProfile?.businessStartDate ?? "",
    legalRepresentative: bizProfile?.legalRepresentative ?? "",
    legalRepresentativeTaxId: bizProfile?.legalRepresentativeTaxId ?? "",
    shippingPolicy: bizProfile?.shippingPolicy ?? "",
    returnPolicy: bizProfile?.returnPolicy ?? "",
    serviceArea: bizProfile?.serviceArea ?? "",
    yearsOfExperience: String(bizProfile?.yearsOfExperience ?? ""),
    travelRadius: String(bizProfile?.travelRadius ?? ""),
  });

  const [contactValues, setContactValues] = useState<ContactFormValues>(() => {
    const { prefix, number } = splitPhoneNumber(seller?.phone ?? "");
    const social = seller?.socialMediaLinks;
    return {
      phone: number,
      phonePrefix: prefix || getDialCodeByIso(getLocales()[0]?.regionCode ?? ""),
      website: seller?.website ?? "",
      preferredContactMethod: seller?.preferredContactMethod ?? "",
      instagram: social?.instagram ?? "",
      facebook: social?.facebook ?? "",
      tiktok: social?.tiktok ?? "",
      linkedin: social?.linkedin ?? "",
    };
  });

  const [locationValues, setLocationValues] = useState<LocationFormValues>({
    countryId: seller?.country?.id ?? null,
    regionId: seller?.region?.id ?? null,
    cityId: seller?.city?.id ?? null,
    countyId: seller?.county?.id ?? null,
    address: seller?.address ?? "",
  });

  const handleLocationChange = (level: LocationLevel, id: number) =>
    setLocationValues((prev) => ({ ...prev, ...pickLocation(level, id) }));

  const setAddress = (address: string) => setLocationValues((prev) => ({ ...prev, address }));

  const saveSeller = async () => {
    const { phone, phonePrefix, website, preferredContactMethod, ...socials } = contactValues;
    const input = {
      website,
      // A prefix alone is not a phone
      phone: phone ? `${phonePrefix}${phone}` : "",
      preferredContactMethod: preferredContactMethod || undefined,
      socialMediaLinks: toSocialLinks(socials, seller?.socialMediaLinks, Boolean(bizProfile)),
      ...locationValues,
    };
    return (await updateSeller({ variables: { input } })).data?.updateSeller;
  };

  const saveProfile = async () => {
    if (personProfile) {
      const input = { ...personValues, birthday: personValues.birthday || undefined };
      return (await updatePerson({ variables: { input } })).data?.updatePersonProfile;
    }
    if (bizProfile) {
      const { businessType, yearsOfExperience, travelRadius, ...rest } = bizValues;
      const input = {
        ...rest,
        businessType: businessType || undefined,
        yearsOfExperience: yearsOfExperience ? Number(yearsOfExperience) : undefined,
        travelRadius: travelRadius ? Number(travelRadius) : undefined,
      };
      return (await updateBusiness({ variables: { input } })).data?.updateBusinessProfile;
    }
    return undefined;
  };

  const handleSave = async () => {
    if (!seller) return;
    const isSaved = await attempt(async () => {
      const [updated, profile] = await Promise.all([saveSeller(), saveProfile()]);
      await refreshSeller({ ...seller, ...updated, profile: profile ?? seller.profile });
    }, t("saveError"));
    if (isSaved) back();
  };

  return {
    personProfile,
    bizProfile,
    personValues,
    bizValues,
    contactValues,
    locationValues,
    isSaving: savingSeller || savingPerson || savingBusiness,
    setPersonValues,
    setBizValues,
    setContactValues,
    handleLocationChange,
    setAddress,
    handleSave,
  };
}
