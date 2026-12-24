import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { formatPrice } from "@/utils/formatPrice";
import { View } from "react-native";
import type { DealProduct } from "../types";

export default function DealProductRow({ product }: { product: DealProduct }) {
  return (
    <View className="flex flex-row items-center gap-3">
      <RemoteImage path={product.images?.[0]} fallbackIconSize={20} className="size-12 rounded-md" />
      <View className="flex flex-1 flex-col">
        <Text size="sm" weight="semibold" numberOfLines={1}>
          {product.name}
        </Text>
        <Text size="sm" weight="bold" color="primary">
          {formatPrice(product.price)}
        </Text>
      </View>
    </View>
  );
}
