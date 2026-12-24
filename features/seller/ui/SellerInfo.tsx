import { DetailRows, type DetailRow } from "@/components/Patterns/ItemDetail";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Badge from "@/components/Primitives/Badge/Badge";
import Chip from "@/components/Primitives/Chip/Chip";
import { Text } from "@/components/Primitives/Text/Text";
import ReportLink from "@/features/contact/ui/ReportLink";
import useIsOwner from "@/hooks/useIsOwner";
import useProfileData from "@/hooks/useProfileData";
import type { PublicSeller } from "@/types/user";
import { cleanText } from "@/utils/formatters";
import { getSocialProfiles, toWebUrl } from "@/utils/links";
import { Globe } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Linking, View } from "react-native";
import { NAMESPACE } from "../i18n";
import { openingHours } from "../utils/sellerInfo";

type Fact = [label: string, value: string | null | undefined];

const toRows = (facts: Fact[]): DetailRow[] =>
  facts.flatMap(([label, value]) => (value ? [{ label, value }] : []));

/** Who a seller is and how they work; only what they filled in. */
export default function SellerInfo({ seller }: { seller: PublicSeller }) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const isOwn = useIsOwner(seller.id);
  const { business, name, typeLabel } = useProfileData(seller);
  // The API gives owners their own links; here they see what visitors do
  const hidesSocials = isOwn && !seller.preferences?.showMySocials;
  const socials = hidesSocials ? [] : getSocialProfiles(seller.socialMediaLinks, Boolean(business));
  const website = business ? cleanText(seller.website) : null;

  const details = toRows([
    [t("details.sellerType"), typeLabel],
    [t("details.businessType"), business?.businessType && t(`businessTypes.${business.businessType}`)],
    [t("details.location"), [seller.region?.region, seller.country?.country].filter(Boolean).join(", ")],
    [t("details.email"), business && seller.email],
  ]);
  const services = toRows([
    [t("services.area"), cleanText(business?.serviceArea)],
    [t("services.radius"), business?.travelRadius ? `${business.travelRadius} km` : null],
    [
      t("services.experience"),
      business?.yearsOfExperience ? t("memberFor.years", { count: business.yearsOfExperience }) : null,
    ],
  ]);
  const policies = toRows([
    [t("policies.shipping"), cleanText(business?.shippingPolicy)],
    [t("policies.returns"), cleanText(business?.returnPolicy)],
  ]);
  const certifications = business?.certifications ?? [];
  const hours = openingHours(business?.businessHours, i18n.language, t("hours.closed"));

  return (
    <>
      {details.length > 0 ? (
        <SectionCard title={t("details.title")}>
          <DetailRows rows={details} />
        </SectionCard>
      ) : null}
      {website || socials.length > 0 ? (
        <SectionCard title={t("details.links")}>
          <View className="flex flex-row flex-wrap gap-2">
            {website ? (
              <Chip
                label={t("details.website")}
                icon={Globe}
                role="link"
                onPress={() => void Linking.openURL(toWebUrl(website))}
              />
            ) : null}
            {socials.map(({ label, url }) => (
              <Chip key={label} label={label} role="link" onPress={() => void Linking.openURL(url)} />
            ))}
          </View>
        </SectionCard>
      ) : null}
      {policies.length > 0 ? (
        <SectionCard title={t("policies.title")}>
          {policies.map(({ label, value }) => (
            <View key={label} className="flex flex-col gap-1">
              <Text size="sm" weight="semibold">
                {label}
              </Text>
              <Text size="sm" color="secondary" className="leading-5">
                {value}
              </Text>
            </View>
          ))}
        </SectionCard>
      ) : null}
      {services.length + certifications.length > 0 ? (
        <SectionCard title={t("services.title")}>
          <DetailRows rows={services} />
          {certifications.length > 0 ? (
            <View className="flex flex-col gap-2">
              <Text size="sm" color="secondary">
                {t("services.certifications")}
              </Text>
              <View className="flex flex-row flex-wrap gap-2">
                {certifications.map((name) => (
                  <Badge key={name} label={name} />
                ))}
              </View>
            </View>
          ) : null}
        </SectionCard>
      ) : null}
      {hours.length > 0 ? (
        <SectionCard title={t("hours.title")}>
          <DetailRows rows={hours} />
        </SectionCard>
      ) : null}
      {isOwn ? null : <ReportLink type="SELLER" id={seller.id} name={name} />}
    </>
  );
}
