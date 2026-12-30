import { MainLayout, PageBody } from "@/components/Layout";
import {
  DetailRows,
  ItemFallback,
  ItemGallery,
  ItemHeading,
  OwnerNotice,
  SellerCard,
} from "@/components/Patterns/ItemDetail";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import { ProductConditionBadge } from "@/components/Primitives/Badge/ProductBadge";
import { Text } from "@/components/Primitives/Text/Text";
import ContactButton from "@/features/chat/ui/ContactButton";
import ReportLink from "@/features/contact/ui/ReportLink";
import DealBar from "@/features/deals/ui/DealBar";
import useTrackItemView from "@/features/tracking/hooks/useTrackItemView";
import useConditionLabel from "@/hooks/useConditionLabel";
import useIsOwner from "@/hooks/useIsOwner";
import { formatPrice } from "@/utils/formatPrice";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import useProduct, { type ProductDetail } from "../hooks/useProduct";
import { NAMESPACE } from "../i18n";
import ImpactCard from "../ui/ImpactCard";

export default function ProductScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { product, ...query } = useProduct(id ?? "");
  useTrackItemView({ itemType: "PRODUCT", itemId: product?.id, sellerId: product?.sellerId });

  if (!product) {
    return (
      <ItemFallback query={query} title={t("product.notFound")} description={t("product.notFoundHint")} />
    );
  }
  return <Product product={product} />;
}

function Product({ product }: { product: ProductDetail }) {
  const { t } = useTranslation(NAMESPACE);
  const conditionLabel = useConditionLabel();
  const isOwn = useIsOwner(product.sellerId);
  const { brand, color, condition, description, environmentalImpact, images, name, price, seller } = product;
  const { interests, isExchangeable } = product;

  return (
    <MainLayout footer={isOwn ? null : <DealBar product={product} />}>
      <ItemGallery paths={images}>
        <ProductConditionBadge condition={condition} label={conditionLabel(condition)} />
      </ItemGallery>
      <PageBody>
        <ItemHeading eyebrow={brand} title={name} price={formatPrice(price)} />
        <OwnerNotice type="PRODUCT" listing={product} />
        {description ? (
          <Text color="secondary" className="leading-5.5">
            {description}
          </Text>
        ) : null}
        <SectionCard title={t("product.details")}>
          <DetailRows
            rows={[
              ...(color ? [{ label: t("product.color"), value: color }] : []),
              { label: t("product.condition"), value: conditionLabel(condition) },
              ...(isExchangeable
                ? [{ label: t("product.swapsFor"), value: interests.join(", ") || t("product.swapsForAny") }]
                : []),
            ]}
          />
        </SectionCard>
        {environmentalImpact ? <ImpactCard impact={environmentalImpact} /> : null}
        {seller ? (
          <SellerCard title={t("product.seller")} seller={seller}>
            {isOwn ? null : <ContactButton itemType="PRODUCT" itemId={product.id} />}
          </SellerCard>
        ) : null}
        {isOwn ? null : <ReportLink type="PRODUCT" id={product.id} name={name} />}
      </PageBody>
    </MainLayout>
  );
}
