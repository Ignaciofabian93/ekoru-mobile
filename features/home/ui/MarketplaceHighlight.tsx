import { MarketplaceRail } from "@/components/Cards/ProductCards";
import { ScreenSection, SectionHeader } from "@/components/Layout";
import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { useHomeProducts } from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";

interface ProductRowProps {
  /** Its texts under `marketplace.` */
  copy: "exchange" | "forSale";
  rail: ReturnType<typeof useHomeProducts>;
}

const ProductRow = ({ copy, rail }: ProductRowProps) => {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <ScreenSection>
      <SectionHeader
        title={t(`marketplace.${copy}.title`)}
        subtitle={t(`marketplace.${copy}.subtitle`)}
        action={{ label: t("marketplace.seeAll"), onPress: () => navigate("/(marketplace)") }}
      />
      <MarketplaceRail {...rail} empty={t(`marketplace.${copy}.empty`)} />
    </ScreenSection>
  );
};

/** Two rows: products open to swaps and products only for sale. */
export default function MarketplaceHighlight() {
  const exchange = useHomeProducts(true);
  const forSale = useHomeProducts(false);

  return (
    <>
      <ProductRow copy="exchange" rail={exchange} />
      <ProductRow copy="forSale" rail={forSale} />
    </>
  );
}
