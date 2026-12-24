import { HorizontalScroll, type RailProps } from "@/components/Layout";
import type { PublicSeller } from "@/types/user";
import { BUSINESS_CARD_WIDTH } from "../constants/settings";
import type { BusinessCardType } from "../hooks/useBusinessCard";
import BusinessCard from "./BusinessCard";
import BusinessCardSkeleton from "./BusinessCardSkeleton";

interface BusinessRailProps extends RailProps {
  cardType: BusinessCardType;
  businesses: PublicSeller[];
  /** How many items each one has published, by seller id. */
  counts?: Record<string, number>;
}

export default function BusinessRail({ cardType, businesses, counts, ...rail }: BusinessRailProps) {
  return (
    <HorizontalScroll itemWidth={BUSINESS_CARD_WIDTH} skeleton={BusinessCardSkeleton} {...rail}>
      {businesses.map((business) => (
        <BusinessCard
          key={business.id}
          cardType={cardType}
          business={business}
          count={counts?.[business.id]}
        />
      ))}
    </HorizontalScroll>
  );
}
