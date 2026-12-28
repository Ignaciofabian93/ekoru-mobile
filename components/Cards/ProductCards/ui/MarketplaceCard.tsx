import type { Product } from "@/features/marketplace/types";
import useAppRouter from "@/hooks/useAppRouter";
import { routes } from "@/utils/routes";
import useProductCard from "../hooks/useProductCard";
import BackSide from "./BackSide";
import CardWrapper from "./CardWrapper";
import FrontSide from "./FrontSide";

interface MarketplaceCardProps {
  product: Product;
  /** For what else opening it does, e.g. count the tap. */
  onOpen?: () => void;
}

/** A second-hand product. It opens its own page. */
export default function MarketplaceCard({ product, onOpen }: MarketplaceCardProps) {
  const { navigate } = useAppRouter();
  const { isFlipped, onFlip, isLiked, onLike } = useProductCard(product, "marketplace");
  const { id, name, images, price, condition, isExchangeable, seller, environmentalImpact } = product;

  return (
    <CardWrapper
      isFlipped={isFlipped}
      front={
        <FrontSide
          cardType="marketplace"
          name={name}
          image={images?.[0]}
          price={price}
          condition={condition}
          isExchangeable={isExchangeable}
          onPress={() => navigate(routes.product(id), onOpen)}
          onFlip={onFlip}
          isLiked={isLiked}
          onLike={onLike}
        />
      }
      back={
        <BackSide
          cardType="marketplace"
          name={name}
          impact={environmentalImpact}
          seller={seller}
          onFlip={onFlip}
        />
      }
    />
  );
}
