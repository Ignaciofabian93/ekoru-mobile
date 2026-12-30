import { MainLayout, PageBody } from "@/components/Layout";
import {
  DetailRows,
  ItemFallback,
  ItemGallery,
  ItemHeading,
  OwnerNotice,
  SellerCard,
  type DetailRow,
} from "@/components/Patterns/ItemDetail";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import ContactButton from "@/features/chat/ui/ContactButton";
import ReportLink from "@/features/contact/ui/ReportLink";
import RatingSummary from "@/features/reviews/ui/RatingSummary";
import ReviewsSection from "@/features/reviews/ui/ReviewsSection";
import useTrackItemView from "@/features/tracking/hooks/useTrackItemView";
import useIsOwner from "@/hooks/useIsOwner";
import { formatPrice } from "@/utils/formatPrice";
import { formatDuration } from "@/utils/formatters";
import { isPaused } from "@/utils/listing";
import { useLocalSearchParams } from "expo-router";
import type { TFunction } from "i18next";
import { Wrench } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useService, { type ServiceDetail } from "../hooks/useService";
import { NAMESPACE } from "../i18n";
import ServiceActions from "../ui/ServiceActions";
import ServiceFaqs from "../ui/ServiceFaqs";
import ServicePackages from "../ui/ServicePackages";

export default function ServiceScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { service, ...query } = useService(id ?? "");
  useTrackItemView({ itemType: "SERVICE", itemId: service?.id, sellerId: service?.sellerId });

  if (!service) return <ItemFallback query={query} title={t("detail.notFound")} />;
  return <Service service={service} />;
}

/** What it costs, worded by its pricing model. */
function priceTexts({ pricingType, basePrice }: ServiceDetail, t: TFunction) {
  if (pricingType === "QUOTATION") {
    return { price: t("detail.summary.onQuotation"), suffix: t("detail.summary.onQuotationHint") };
  }
  if (basePrice === null) return { price: t("detail.summary.noPrice") };
  return {
    prefix: pricingType === "PACKAGE" ? t("detail.summary.from") : null,
    price: formatPrice(basePrice),
    suffix: pricingType === "HOURLY" ? t("detail.summary.perHour") : null,
  };
}

/** Only the rows the provider has filled in. */
function detailRows(service: ServiceDetail, t: TFunction, tCommon: TFunction): DetailRow[] {
  const { pricingType, duration, isRemoteService, serviceRadius, serviceLocations, advanceBookingDays } =
    service;
  const rows: [label: string, value: string | false | null | undefined][] = [
    ["pricingType", pricingType && tCommon(`listing.pricing.${pricingType}`)],
    ["priceRange", service.priceRange],
    ["duration", duration ? formatDuration(duration) : null],
    ["remote", isRemoteService !== null && t(isRemoteService ? "detail.details.yes" : "detail.details.no")],
    ["radius", serviceRadius ? t("detail.details.radiusValue", { km: serviceRadius }) : null],
    ["locations", serviceLocations?.join(", ")],
    [
      "advanceBooking",
      advanceBookingDays ? t("detail.details.advanceBookingValue", { days: advanceBookingDays }) : null,
    ],
  ];
  return rows.flatMap(([label, value]) => (value ? [{ label: t(`detail.details.${label}`), value }] : []));
}

function Service({ service }: { service: ServiceDetail }) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const isOwn = useIsOwner(service.sellerId);
  const { averageRating, description, images, name, reviewCount, seller, serviceCategory } = service;
  const isAvailable = isPaused(service) ? false : service.isCurrentlyAvailable;
  const rows = detailRows(service, t, tCommon);

  return (
    <MainLayout>
      <ItemGallery paths={images?.length ? images : [service.displayImage]} fallbackIcon={Wrench}>
        {isAvailable !== null ? (
          <Badge
            tone={isAvailable ? "emerald" : "gray"}
            label={isAvailable ? t("detail.summary.available") : tCommon("listing.unavailable")}
          />
        ) : null}
      </ItemGallery>
      <PageBody>
        <ItemHeading eyebrow={serviceCategory?.subCategory} title={name} {...priceTexts(service, t)}>
          <RatingSummary average={averageRating} count={reviewCount} />
        </ItemHeading>
        {description ? (
          <Text color="secondary" className="leading-5.5">
            {description}
          </Text>
        ) : null}
        <OwnerNotice type="SERVICE" listing={service} />
        {isOwn || isPaused(service) ? null : <ServiceActions service={service} />}
        {rows.length > 0 ? (
          <SectionCard title={t("detail.details.title")}>
            <DetailRows rows={rows} />
          </SectionCard>
        ) : null}
        {service.packages?.length ? <ServicePackages packages={service.packages} /> : null}
        {service.faqs?.length ? <ServiceFaqs faqs={service.faqs} /> : null}
        <ReviewsSection kind="SERVICE" id={service.id} />
        {seller ? (
          <SellerCard title={t("provider")} seller={seller}>
            {isOwn ? null : <ContactButton itemType="SERVICE" itemId={service.id} />}
          </SellerCard>
        ) : null}
        {isOwn ? null : <ReportLink type="SERVICE" id={service.id} name={name} />}
      </PageBody>
    </MainLayout>
  );
}
