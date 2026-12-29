import { BusinessDirectory } from "@/components/Patterns/Catalog";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-1.jpg");

/** Every store in EKORU. */
export default function StorePartnersScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <BusinessDirectory
      kind="stores"
      title={t("partners.title")}
      subtitle={t("partners.subtitle")}
      wallpaper={WALLPAPER}
      parent={{ label: t("stores"), href: "/(stores)" }}
      listTitle={t("stores")}
      empty={t("partners.empty")}
    />
  );
}
