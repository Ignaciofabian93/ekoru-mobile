import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import IconButton from "@/components/Primitives/Button/IconButton";
import MainButton from "@/components/Primitives/Button/MainButton";
import QuantityStepper from "@/components/Primitives/QuantityStepper/QuantityStepper";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import useCartStore, { type CartGroup, type CartItem } from "@/store/useCartStore";
import { formatPrice } from "@/utils/formatPrice";
import { Store, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

function CartLine({ item }: { item: CartItem }) {
  const { t } = useTranslation(NAMESPACE);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const { productId } = item;

  return (
    <View className="flex flex-row items-center gap-3">
      <RemoteImage path={item.image} className="size-20 rounded-lg" />
      <View className="flex flex-1 flex-col gap-1">
        <Text weight="medium" numberOfLines={2} className="leading-5">
          {item.name}
        </Text>
        <Text weight="bold" color="primary">
          {formatPrice(item.unitPrice)}
        </Text>
        <QuantityStepper
          value={item.quantity}
          max={item.maxStock}
          onChange={(quantity) => updateQuantity(productId, quantity)}
        />
      </View>
      <IconButton
        icon={Trash2}
        label={t("item.remove")}
        iconColor={colors.danger}
        onPress={() => removeItem(productId)}
      />
    </View>
  );
}

/** What is bought from one seller, paid on its own. */
export default function CartGroupCard({ group }: { group: CartGroup }) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { navigate } = useAppRouter();

  return (
    <SectionCard icon={Store} title={group.sellerName ?? tCommon("seller.unnamed")}>
      {group.items.map((item) => (
        <CartLine key={item.productId} item={item} />
      ))}
      <View className="flex flex-row items-center justify-between border-t border-slate-200 pt-4">
        <Text color="secondary">{t("checkout.summary.subtotal")}</Text>
        <Text size="lg" weight="bold">
          {formatPrice(group.subtotal)}
        </Text>
      </View>
      <MainButton
        text={t("actions.checkout")}
        size="lg"
        fullWidth
        onPress={() => navigate({ pathname: "/(cart)/checkout", params: { g: group.id } })}
      />
    </SectionCard>
  );
}
