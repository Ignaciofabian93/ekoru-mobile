import { BusinessDirectory } from "@/components/Patterns/Catalog";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-2.jpg");

/** Every service provider in EKORU. */
export default function ServicePartnersScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <BusinessDirectory
      kind="services"
      title={t("partners.title")}
      subtitle={t("partners.subtitle")}
      wallpaper={WALLPAPER}
      parent={{ label: t("services"), href: "/(services)" }}
      listTitle={t("providers")}
      empty={t("partners.empty")}
    />
  );
}
