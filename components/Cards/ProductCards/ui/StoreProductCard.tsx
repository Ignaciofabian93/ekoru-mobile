import type { StoreListProduct } from "@/features/stores/types";
import useAppRouter from "@/hooks/useAppRouter";
import { routes } from "@/utils/routes";
import useProductCard from "../hooks/useProductCard";
import BackSide from "./BackSide";
import CardWrapper from "./CardWrapper";
import FrontSide from "./FrontSide";

interface StoreProductCardProps {
  product: StoreListProduct;
  /** For what else opening it does, e.g. count the tap. */
  onOpen?: () => void;
}

/** A store's product. It opens its own page. */
export default function StoreProductCard({ product, onOpen }: StoreProductCardProps) {
  const { navigate } = useAppRouter();
  const { isFlipped, onFlip, isLiked, onLike } = useProductCard(product, "store");
  const { id, name, images, price, hasOffer, offerPrice, stock, isLowStock, materials, seller } = product;
  const isSoldOut = stock != null && stock <= 0;
  const salePrice = hasOffer && typeof offerPrice === "number" && offerPrice < price ? offerPrice : undefined;

  return (
    <CardWrapper
      isFlipped={isFlipped}
      front={
        <FrontSide
          cardType="store"
          name={name}
          image={images?.[0]}
          price={price}
          offerPrice={salePrice}
          discount={salePrice === undefined ? undefined : Math.round((1 - salePrice / price) * 100)}
          rating={product.averageRating}
          reviews={product.reviewsNumber}
          isSoldOut={isSoldOut}
          lowStock={isLowStock && !isSoldOut ? stock : undefined}
          onPress={() => navigate(routes.storeProduct(id), onOpen)}
          onFlip={onFlip}
          isLiked={isLiked}
          onLike={onLike}
        />
      }
      back={<BackSide cardType="store" name={name} materials={materials} seller={seller} onFlip={onFlip} />}
    />
  );
}
