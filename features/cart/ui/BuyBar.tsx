import MainButton from "@/components/Primitives/Button/MainButton";
import useAppRouter from "@/hooks/useAppRouter";
import { Check, ShoppingCart } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

interface BuyBarProps {
  inCart: boolean;
  onAdd: () => void;
  /** Before the button, e.g. the quantity. */
  children?: ReactNode;
}

/** The footer of a product: adds it to the cart, then leads to it. */
export default function BuyBar({ inCart, onAdd, children }: BuyBarProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  if (inCart) {
    return (
      <MainButton
        text={t("actions.inCart")}
        leftIcon={Check}
        variant="secondary"
        size="lg"
        fullWidth
        onPress={() => navigate("/(cart)")}
      />
    );
  }

  return (
    <View className="flex flex-row items-center gap-4">
      {children}
      <View className="flex-1">
        <MainButton text={t("actions.add")} leftIcon={ShoppingCart} size="lg" fullWidth onPress={onAdd} />
      </View>
    </View>
  );
}
