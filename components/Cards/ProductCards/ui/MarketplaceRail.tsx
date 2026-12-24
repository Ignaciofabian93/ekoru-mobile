import { CARD_WIDTH, HorizontalScroll, type RailProps } from "@/components/Layout";
import type { Product } from "@/features/marketplace/types";
import CardSkeleton from "./CardSkeleton";
import MarketplaceCard from "./MarketplaceCard";

export default function MarketplaceRail({ products, ...rail }: RailProps & { products: Product[] }) {
  return (
    <HorizontalScroll itemWidth={CARD_WIDTH} skeleton={CardSkeleton} {...rail}>
      {products.map((product) => (
        <MarketplaceCard key={product.id} product={product} />
      ))}
    </HorizontalScroll>
  );
}
