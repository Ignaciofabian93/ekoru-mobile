import { ProductConditionBadge, ProductInfoBadge } from "@/components/Primitives/Badge/ProductBadge";
import IconButton from "@/components/Primitives/Button/IconButton";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useConditionLabel from "@/hooks/useConditionLabel";
import type { ProductCondition } from "@/types/enums";
import { formatPrice } from "@/utils/formatPrice";
import { formatNumber } from "@/utils/formatters";
import { ArrowRight, Clock, Heart, RotateCw, Star } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { NAMESPACE } from "../i18n";

export type CardType = "marketplace" | "store" | "service";

interface FrontSideProps {
  cardType: CardType;
  name: string;
  image?: string | null;
  price?: number | null;
  offerPrice?: number;
  discount?: number;
  rating?: number | null;
  reviews?: number | null;
  condition?: ProductCondition | null;
  isExchangeable?: boolean | null;
  isSoldOut?: boolean;
  lowStock?: number;
  duration?: string | null;
  category?: string | null;
  onPress: () => void;
  onFlip: () => void;
  isLiked?: boolean;
  /** The heart hides without it. */
  onLike?: () => void;
}

const Tags = ({ isExchangeable, lowStock, duration, category, condition }: FrontSideProps) => {
  const { t } = useTranslation(NAMESPACE);
  const conditionLabel = useConditionLabel();
  return (
    <View className="absolute inset-x-2 bottom-2 flex flex-col items-start gap-1">
      {isExchangeable ? <ProductInfoBadge type="EXCHANGEABLE" label={t("badges.acceptsExchange")} /> : null}
      {lowStock ? (
        <ProductInfoBadge type="LOW_STOCK" label={t("stock.lowStock", { value: String(lowStock) })} />
      ) : null}
      {duration ? <ProductInfoBadge type="DURATION" icon={Clock} label={duration} /> : null}
      {category ? <ProductInfoBadge type="CATEGORY" label={category} /> : null}
      {condition ? <ProductConditionBadge condition={condition} label={conditionLabel(condition)} /> : null}
    </View>
  );
};

const OfferTags = ({ discount, isSoldOut }: FrontSideProps) => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View className="absolute top-2 left-2 flex flex-col items-start gap-1">
      {discount ? (
        <ProductInfoBadge type="OFFER" label={t("badges.discount", { value: String(discount) })} />
      ) : null}
      {isSoldOut ? <ProductInfoBadge type="SOLD_OUT" label={t("badges.soldOut")} /> : null}
    </View>
  );
};

const Actions = ({ cardType, isLiked, onLike, onFlip }: FrontSideProps) => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View className="absolute top-2 right-2 flex flex-col items-center gap-1.5">
      {onLike ? (
        <IconButton
          icon={Heart}
          label={t("actions.like")}
          onPress={onLike}
          variant="surface"
          size="sm"
          iconColor={isLiked ? colors.danger : colors.foreground}
          filled={isLiked}
          selected={isLiked}
        />
      ) : null}
      <IconButton
        icon={RotateCw}
        label={t(cardType === "service" ? "actions.showDetails" : "actions.showImpact")}
        onPress={onFlip}
        variant="primary"
        size="sm"
      />
    </View>
  );
};

// The image takes what the texts leave of the card's height.
const Header = (props: FrontSideProps) => (
  <View className="min-h-0 flex-1 overflow-hidden rounded-xl bg-background-tertiary">
    <RemoteImage
      path={props.image}
      fallbackIconSize={36}
      className={props.isSoldOut ? "size-full opacity-45" : "size-full"}
    />
    <Tags {...props} />
    <OfferTags {...props} />
    <Actions {...props} />
  </View>
);

const Rating = ({ rating, reviews }: { rating: number; reviews?: number | null }) => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View
      className="mr-auto flex flex-row items-center gap-0.5"
      accessible
      accessibilityLabel={t("rating.label", { value: formatNumber(rating) })}
    >
      <Star size={12} strokeWidth={1.5} color={colors.accentHover} fill={colors.accentHover} />
      <Text size="xs" weight="bold">
        {formatNumber(rating)}
      </Text>
      {reviews ? (
        <Text size="xs" color="tertiary">
          {t("rating.reviews", { value: String(reviews) })}
        </Text>
      ) : null}
    </View>
  );
};

const Body = ({ cardType, name, price, offerPrice }: FrontSideProps) => {
  const { t } = useTranslation(NAMESPACE);
  const shownPrice = offerPrice ?? price;
  return (
    <View className="flex flex-col gap-1 px-2 pt-2.5 pb-1.5">
      <View className="flex min-h-7 flex-row flex-wrap items-baseline gap-x-1.5">
        {shownPrice ? (
          <>
            {cardType === "service" ? (
              <Text size="xs" weight="bold" color="tertiary">
                {t("price.from")}
              </Text>
            ) : null}
            <Text size="lg" weight="bold" color="primary" numberOfLines={1} className="shrink">
              {formatPrice(shownPrice)}
            </Text>
            {offerPrice !== undefined && price ? (
              <Text size="xs" color="tertiary" className="shrink line-through" numberOfLines={1}>
                {formatPrice(price)}
              </Text>
            ) : null}
          </>
        ) : cardType === "service" ? (
          <Text size="sm" weight="bold" color="primary" numberOfLines={1} className="shrink">
            {t("price.onQuote")}
          </Text>
        ) : null}
      </View>

      <Text size="sm" weight="semibold" numberOfLines={2} className="min-h-9 leading-4.5">
        {name}
      </Text>
    </View>
  );
};

const Footer = ({ rating, reviews }: FrontSideProps) => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View className="mx-2 mt-1 flex min-h-9 flex-row items-center justify-end gap-1 border-t border-slate-200/80">
      {rating ? <Rating rating={rating} reviews={reviews} /> : null}
      <Text size="sm" weight="bold" numberOfLines={1} className="shrink text-primary-active">
        {t("cta.BROWSE")}
      </Text>
      <ArrowRight size={15} strokeWidth={2.25} color={colors.primaryActive} />
    </View>
  );
};

export default function FrontSide(props: FrontSideProps) {
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="link"
      accessibilityLabel={props.name}
      className="flex flex-1 flex-col p-1"
    >
      <Header {...props} />
      <Body {...props} />
      <Footer {...props} />
    </Pressable>
  );
}
