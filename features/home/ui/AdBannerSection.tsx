import AdBanner, { type AdBannerVariant } from "@/components/Patterns/AdBanner/AdBanner";
import { router, type Href } from "expo-router";
import { BookOpen, Package, Recycle, Store, Toolbox, UsersRound, type LucideIcon } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

type Domain = "marketplace" | "stores" | "services" | "community" | "blog" | "recycle";

const DOMAIN: Record<Domain, { icon: LucideIcon; route: Href }> = {
  marketplace: { icon: Package, route: "/(marketplace)" },
  stores: { icon: Store, route: "/(stores)" },
  services: { icon: Toolbox, route: "/(services)" },
  community: { icon: UsersRound, route: "/(community)" },
  blog: { icon: BookOpen, route: "/(blog)" },
  recycle: { icon: Recycle, route: "/recycle" },
};

/** A home promo band for one section — the web app's `AdBannerSection`. */
export default function AdBannerSection({ domain, variant }: { domain: Domain; variant: AdBannerVariant }) {
  const { t } = useTranslation(NAMESPACE);
  const { icon, route } = DOMAIN[domain];

  return (
    <AdBanner
      variant={variant}
      icon={icon}
      title={t(`adSections.${domain}.title`)}
      description={t(`adSections.${domain}.description`)}
      ctaText={t(`adSections.${domain}.cta`)}
      onPress={() => router.push(route)}
    />
  );
}
