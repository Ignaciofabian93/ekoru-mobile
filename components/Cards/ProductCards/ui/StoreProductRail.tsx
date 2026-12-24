import { CARD_WIDTH, HorizontalScroll, type RailProps } from "@/components/Layout";
import type { StoreListProduct } from "@/features/stores/types";
import CardSkeleton from "./CardSkeleton";
import StoreProductCard from "./StoreProductCard";

export default function StoreProductRail({
  products,
  ...rail
}: RailProps & { products: StoreListProduct[] }) {
  return (
    <HorizontalScroll itemWidth={CARD_WIDTH} skeleton={CardSkeleton} {...rail}>
      {products.map((product) => (
        <StoreProductCard key={product.id} product={product} />
      ))}
    </HorizontalScroll>
  );
}
