import Notice from "@/components/Feedback/Notice/Notice";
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
import QuantityStepper from "@/components/Primitives/QuantityStepper/QuantityStepper";
import { Text } from "@/components/Primitives/Text/Text";
import useAddToCart from "@/features/cart/hooks/useAddToCart";
import BuyBar from "@/features/cart/ui/BuyBar";
import { unitPriceOf } from "@/features/cart/utils/price";
import ContactButton from "@/features/chat/ui/ContactButton";
import ReportLink from "@/features/contact/ui/ReportLink";
import RatingSummary from "@/features/reviews/ui/RatingSummary";
import ReviewsSection from "@/features/reviews/ui/ReviewsSection";
import useTrackItemView from "@/features/tracking/hooks/useTrackItemView";
import useIsOwner from "@/hooks/useIsOwner";
import { useIsInCart } from "@/store/useCartStore";
import { formatPrice } from "@/utils/formatPrice";
import { formatMeasure, formatNumber } from "@/utils/formatters";
import { isPaused } from "@/utils/listing";
import { useLocalSearchParams } from "expo-router";
import type { TFunction } from "i18next";
import { Info, Layers, Sparkles } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useStoreProduct, { type StoreProductDetail } from "../hooks/useStoreProduct";
import { NAMESPACE } from "../i18n";

export default function StoreProductScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { product, ...query } = useStoreProduct(id ?? "");
  useTrackItemView({ itemType: "STORE_PRODUCT", itemId: product?.id, sellerId: product?.sellerId });

  if (!product) {
    return (
      <ItemFallback query={query} title={t("product.notFound")} description={t("product.notFoundHint")} />
    );
  }
  return <StoreProduct product={product} />;
}

/** Only the rows the store has filled in. */
function detailRows(product: StoreProductDetail, t: TFunction, tCommon: TFunction): DetailRow[] {
  const { color, weight, weightUnit, length, width, height, dimensionUnit, recycledContent } = product;
  const measures = [length, width, height].flatMap((side) => (side ? [formatMeasure(side)] : []));
  const warranty = product.warrantyDuration
    ? t("product.warrantyMonths", { count: product.warrantyDuration })
    : t("product.warrantyIncluded");
  const rows: [label: string, value: string | false | null | undefined][] = [
    ["color", color],
    ["weight", weight ? `${formatMeasure(weight)} ${tCommon(`listing.units.${weightUnit ?? "KG"}`)}` : null],
    [
      "dimensions",
      measures.length > 0 && `${measures.join(" × ")} ${tCommon(`listing.units.${dimensionUnit ?? "CM"}`)}`,
    ],
    ["recycledContent", recycledContent ? `${formatNumber(recycledContent)}%` : null],
    ["warranty", product.warranty && warranty],
  ];
  return rows.flatMap(([label, value]) => (value ? [{ label: t(`product.${label}`), value }] : []));
}

function StoreProduct({ product }: { product: StoreProductDetail }) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const [quantity, setQuantity] = useState(1);
  const addToCart = useAddToCart();
  const inCart = useIsInCart(Number(product.id));
  const isOwn = useIsOwner(product.sellerId);
  const { brand, description, features, images, name, price, seller, stock = 0 } = product;
  const rows = detailRows(product, t, tCommon);
  const paused = isPaused(product);
  const isAvailable = stock > 0 && !paused;
  const stockLabel = stock > 0 ? tCommon("listing.stock", { count: stock }) : tCommon("listing.outOfStock");

  const unitPrice = unitPriceOf(product);
  // Until the store connects Cobros nobody can pay it, but buyers can still write to it.
  const isPayable = seller?.canReceivePayments !== false;
  const materials = [...(product.materials ?? [])].sort((a, b) => b.percentage - a.percentage);

  const add = () => {
    if (addToCart(product, quantity)) setQuantity(1);
  };

  return (
    <MainLayout
      footer={
        !isOwn && isAvailable && isPayable ? (
          <BuyBar inCart={inCart} onAdd={add}>
            <QuantityStepper value={quantity} max={stock} onChange={setQuantity} />
          </BuyBar>
        ) : null
      }
    >
      <ItemGallery paths={images} />
      <PageBody>
        <ItemHeading
          eyebrow={brand}
          title={name}
          price={formatPrice(unitPrice)}
          oldPrice={unitPrice < price ? formatPrice(price) : undefined}
        >
          <Badge
            tone={isAvailable ? "emerald" : "wine"}
            label={paused ? tCommon("listing.unavailable") : stockLabel}
            className="mt-1"
          />
          <RatingSummary average={product.averageRating} count={product.reviewsNumber} />
        </ItemHeading>
        <OwnerNotice type="STORE_PRODUCT" listing={product} />
        {!isOwn && !isPayable ? (
          <Notice icon={Info} tone="amber" description={t("product.sellerNotPayable")} />
        ) : null}
        {description ? (
          <Text color="secondary" className="leading-5.5">
            {description}
          </Text>
        ) : null}
        {features?.length ? (
          <SectionCard icon={Sparkles} title={t("product.features")} className="gap-2">
            {features.map((feature) => (
              <Text key={feature} size="sm">
                {`•  ${feature}`}
              </Text>
            ))}
          </SectionCard>
        ) : null}
        {rows.length > 0 ? (
          <SectionCard title={t("product.details")}>
            <DetailRows rows={rows} />
          </SectionCard>
        ) : null}
        {materials.length > 0 ? (
          <SectionCard icon={Layers} title={t("product.materials")}>
            <Text size="sm" color="secondary">
              {t("product.materialsSubtitle")}
            </Text>
            <DetailRows
              rows={materials.map(({ label, percentage }) => ({
                label,
                value: `${formatNumber(percentage)}%`,
              }))}
            />
          </SectionCard>
        ) : null}
        <ReviewsSection kind="STORE_PRODUCT" id={product.id} />
        {seller ? (
          <SellerCard title={t("product.seller")} seller={seller}>
            {isOwn ? null : <ContactButton itemType="STORE_PRODUCT" itemId={product.id} />}
          </SellerCard>
        ) : null}
        {isOwn ? null : <ReportLink type="STORE_PRODUCT" id={product.id} name={name} />}
      </PageBody>
    </MainLayout>
  );
}
