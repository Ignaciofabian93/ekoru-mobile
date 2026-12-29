import { BusinessRail } from "@/components/Cards/BusinessCard";
import { ScreenSection, SectionHeader } from "@/components/Layout";
import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { useHomeBusinesses } from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";

const KINDS = {
  store: { copy: "stores", empty: "stores.noStores", route: "/(stores)/store-partners" },
  provider: { copy: "services", empty: "services.noServices", route: "/(services)/service-partners" },
} as const;

/** Eco stores or eco services. */
export default function BusinessHighlight({ kind }: { kind: keyof typeof KINDS }) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const rail = useHomeBusinesses(kind);
  const { copy, empty, route } = KINDS[kind];

  return (
    <ScreenSection>
      <SectionHeader
        title={t(`${copy}.title`)}
        subtitle={t(`${copy}.subtitle`)}
        action={{ label: t(`${copy}.seeAll`), onPress: () => navigate(route) }}
      />
      <BusinessRail cardType={kind} {...rail} empty={t(empty)} />
    </ScreenSection>
  );
}
