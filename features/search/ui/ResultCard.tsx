import { MarketplaceCard, ServiceCard, StoreProductCard } from "@/components/Cards/ProductCards";
import type { SearchHit } from "../types";

interface ResultCardProps {
  hit: SearchHit;
  onOpen: () => void;
}

/** A listing that matches, with the card it has in its own catalog. */
export default function ResultCard({ hit: { product, storeProduct, service }, onOpen }: ResultCardProps) {
  if (product) return <MarketplaceCard product={product} onOpen={onOpen} />;
  if (storeProduct) return <StoreProductCard product={storeProduct} onOpen={onOpen} />;
  if (service) return <ServiceCard service={service} onOpen={onOpen} />;
  return null;
}
