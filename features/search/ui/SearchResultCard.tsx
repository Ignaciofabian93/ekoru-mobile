import Badge from "@/components/Primitives/Badge/Badge";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import type { Tone } from "@/design/tokens";
import { trackSearchClick } from "@/features/tracking/track";
import useAppRouter from "@/hooks/useAppRouter";
import type { ListingType } from "@/types/general";
import { formatPrice } from "@/utils/formatPrice";
import { routes } from "@/utils/routes";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { SearchResultItem } from "../types";

const TYPE_TONE: Record<ListingType, Tone> = { PRODUCT: "sage", STORE_PRODUCT: "violet", SERVICE: "cyan" };

interface SearchResultCardProps {
  item: SearchResultItem;
  /** The search it came from: a tap counts for it. */
  searchId: number | null;
  /** Its place in the results, from 1. */
  position: number;
}

export default function SearchResultCard({ item, searchId, position }: SearchResultCardProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const { id, type, name, images, hasOffer, offerPrice } = item;
  const price = (hasOffer ? offerPrice : null) ?? item.price;

  const open = () => {
    if (searchId) trackSearchClick({ searchId, itemType: type, itemId: id, position });
    navigate(routes.listing(type, id));
  };

  return (
    <Pressable
      onPress={open}
      accessibilityRole="link"
      className="flex flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-surface p-3 active:bg-surface-active"
    >
      <RemoteImage path={images?.[0]} fallbackIconSize={24} className="size-18 rounded-lg" />
      <View className="flex flex-1 flex-col gap-1">
        <Badge label={t(`type${type}`)} tone={TYPE_TONE[type]} />
        <Text size="sm" weight="semibold" numberOfLines={2}>
          {name}
        </Text>
        {price === null || price === undefined ? null : (
          <Text size="sm" weight="bold" color="primary">
            {formatPrice(price)}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
