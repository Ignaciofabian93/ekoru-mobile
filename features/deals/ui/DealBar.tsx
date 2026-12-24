import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import type { ProductDetail } from "@/features/marketplace/hooks/useProduct";
import useAppRouter from "@/hooks/useAppRouter";
import useConfirm from "@/hooks/useConfirm";
import useRequireAuth from "@/hooks/useRequireAuth";
import { formatPrice } from "@/utils/formatPrice";
import { isPaused } from "@/utils/listing";
import { HandCoins, Handshake, Repeat } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useHasOpenDeal from "../hooks/useHasOpenDeal";
import useProposeDeal from "../hooks/useProposeDeal";
import { NAMESPACE } from "../i18n";

/** The footer of a person's used product: it is bought in cash or swapped, as a deal between the two. */
export default function DealBar({ product }: { product: ProductDetail }) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { navigate } = useAppRouter();
  const { requireAuth } = useRequireAuth();
  const confirm = useConfirm();
  const id = Number(product.id);
  const hasOpenDeal = useHasOpenDeal(id);
  const { proposePurchase, isRequesting } = useProposeDeal();

  const request = async () => {
    if (!requireAuth()) return;
    const isSure = await confirm({
      title: t("purchase.title"),
      message: t("purchase.message", { price: formatPrice(product.price) }),
      confirmLabel: t("purchase.confirm"),
    });
    if (isSure) await proposePurchase(id);
  };

  const swap = () => {
    if (requireAuth()) navigate({ pathname: "/(deals)/propose-exchange", params: { id: product.id } });
  };

  if (hasOpenDeal) {
    return (
      <MainButton
        text={t("viewDeal")}
        leftIcon={Handshake}
        variant="secondary"
        size="lg"
        fullWidth
        onPress={() => navigate("/(deals)?tab=buyer")}
      />
    );
  }

  const isReserved = product.reservedUntil ? new Date(product.reservedUntil) > new Date() : false;
  const closed =
    (product.soldAt && t("sold")) ||
    (isReserved && t("reserved")) ||
    (isPaused(product) && tCommon("listing.unavailable"));
  if (closed) {
    return (
      <Text weight="medium" color="secondary" align="center">
        {closed}
      </Text>
    );
  }

  return (
    <View className="flex flex-col gap-2">
      <ButtonRow>
        {product.isExchangeable ? (
          <MainButton
            text={t("swap")}
            leftIcon={Repeat}
            variant="outline"
            size="lg"
            fullWidth
            onPress={swap}
          />
        ) : null}
        <MainButton
          text={t("requestPurchase")}
          leftIcon={HandCoins}
          size="lg"
          fullWidth
          loading={isRequesting}
          onPress={() => void request()}
        />
      </ButtonRow>
      <Text size="xs" color="tertiary" align="center">
        {t("cashHint")}
      </Text>
    </View>
  );
}
