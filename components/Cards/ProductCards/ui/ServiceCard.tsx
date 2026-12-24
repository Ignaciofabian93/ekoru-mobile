import type { ServiceNode } from "@/features/services/types";
import useAppRouter from "@/hooks/useAppRouter";
import { formatDuration } from "@/utils/formatters";
import { routes } from "@/utils/routes";
import useProductCard from "../hooks/useProductCard";
import BackSide from "./BackSide";
import CardWrapper from "./CardWrapper";
import FrontSide from "./FrontSide";

/** A service on offer. It opens its own page. */
export default function ServiceCard({ service }: { service: ServiceNode }) {
  const { navigate } = useAppRouter();
  const { isFlipped, onFlip, isLiked, onLike } = useProductCard(service, "service");
  const { id, name, description, displayImage, basePrice, duration, serviceCategory, seller } = service;

  return (
    <CardWrapper
      isFlipped={isFlipped}
      front={
        <FrontSide
          cardType="service"
          name={name}
          image={displayImage}
          price={basePrice}
          rating={service.averageRating}
          reviews={service.reviewCount}
          duration={duration ? formatDuration(duration) : undefined}
          category={serviceCategory?.subCategory}
          onPress={() => navigate(routes.service(id))}
          onFlip={onFlip}
          isLiked={isLiked}
          onLike={onLike}
        />
      }
      back={
        <BackSide cardType="service" name={name} description={description} seller={seller} onFlip={onFlip} />
      }
    />
  );
}
