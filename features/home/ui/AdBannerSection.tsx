import AdBanner from "@/components/Patterns/AdBanner/AdBanner";
import type { AdBannerVariant } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import type { Href } from "expo-router";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const ROUTES = {
  marketplace: "/(marketplace)",
  stores: "/(stores)",
  services: "/(services)",
  blog: "/(blog)",
  recycle: "/recycle",
} as const satisfies Record<string, Href>;

interface AdBannerSectionProps {
  domain: keyof typeof ROUTES;
  variant: AdBannerVariant;
}

export default function AdBannerSection({ domain, variant }: AdBannerSectionProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <AdBanner
      variant={variant}
      title={t(`adSections.${domain}.title`)}
      description={t(`adSections.${domain}.description`)}
      ctaText={t(`adSections.${domain}.cta`)}
      onPress={() => navigate(ROUTES[domain])}
    />
  );
}
