import { RecordActions } from "@/components/Cards/RecordCard/RecordCard";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import IconButton from "@/components/Primitives/Button/IconButton";
import MainButton from "@/components/Primitives/Button/MainButton";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { unitPriceOf } from "@/features/cart/utils/price";
import useAppRouter from "@/hooks/useAppRouter";
import type { ListingType } from "@/types/general";
import { formatPrice } from "@/utils/formatPrice";
import { routes } from "@/utils/routes";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import type { MyListing } from "../../utils/listings";
import { NAMESPACE } from "./i18n";

interface ListingCardProps {
  type: ListingType;
  listing: MyListing;
  busy: boolean;
  onToggle: () => void;
  onDelete: () => void;
}

export default function ListingCard({ type, listing, busy, onToggle, onDelete }: ListingCardProps) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { navigate } = useAppRouter();
  const { id, name, images, isActive } = listing;
  const price = "stock" in listing ? unitPriceOf(listing) : listing.price;
  const isSold = "soldAt" in listing && Boolean(listing.soldAt);

  return (
    <SectionCard className="gap-2">
      <View className="flex flex-row items-start gap-1">
        <Pressable
          onPress={() => navigate(routes.listing(type, id))}
          accessibilityRole="link"
          accessibilityLabel={`${t("actions.view")}: ${name}`}
          className="flex flex-1 flex-row items-center gap-3 active:opacity-70"
        >
          <RemoteImage path={images[0]} className="size-20 rounded-xl" />
          <View className="flex flex-1 flex-col gap-1">
            <Text weight="semibold" numberOfLines={2}>
              {name}
            </Text>
            <Text weight="bold" color="primary">
              {price === null ? tCommon("listing.pricing.QUOTATION") : formatPrice(price)}
            </Text>
            {"stock" in listing ? (
              <Text size="sm" color={listing.stock > 0 ? "secondary" : "error"}>
                {listing.stock > 0
                  ? tCommon("listing.stock", { count: listing.stock })
                  : tCommon("listing.outOfStock")}
              </Text>
            ) : null}
          </View>
        </Pressable>
        <IconButton
          icon={Trash2}
          label={`${t("actions.delete")}: ${name}`}
          iconColor={colors.danger}
          disabled={busy}
          onPress={onDelete}
        />
      </View>
      {isSold ? null : (
        <RecordActions>
          <MainButton
            text={t("actions.edit")}
            leftIcon={Pencil}
            size="sm"
            disabled={busy}
            onPress={() => navigate(routes.editListing(type, id))}
          />
          <MainButton
            text={t(isActive ? "actions.deactivate" : "actions.activate")}
            leftIcon={isActive ? EyeOff : Eye}
            variant="outline"
            size="sm"
            disabled={busy}
            onPress={onToggle}
          />
        </RecordActions>
      )}
    </SectionCard>
  );
}
