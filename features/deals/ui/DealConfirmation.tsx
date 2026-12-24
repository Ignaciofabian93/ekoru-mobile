import Badge from "@/components/Primitives/Badge/Badge";
import MainButton from "@/components/Primitives/Button/MainButton";
import Checkbox from "@/components/Primitives/Checkbox/Checkbox";
import { Text } from "@/components/Primitives/Text/Text";
import useImagePicker from "@/hooks/useImagePicker";
import { formatPrice } from "@/utils/formatPrice";
import { Clock, ImagePlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { Deal, DealPerspective } from "../types";
import { timeLeft, type dealCash } from "../utils";

interface DealConfirmationProps {
  deal: Deal;
  perspective: DealPerspective;
  cash: ReturnType<typeof dealCash>;
  busy: boolean;
  onConfirm: (photoUri?: string, compensationSettled?: boolean) => void;
}

/** An accepted deal, until this party confirms the delivery. */
export default function DealConfirmation({
  deal,
  perspective,
  cash,
  busy,
  onConfirm,
}: DealConfirmationProps) {
  const { t } = useTranslation(NAMESPACE);
  const pickImages = useImagePicker();
  const [photo, setPhoto] = useState<string>();
  const [hasCash, setHasCash] = useState(false);
  const left = timeLeft(deal.confirmationDeadline);
  // The seller gets an item only in an exchange.
  const getsItem = perspective === "buyer" || deal.type === "EXCHANGE";
  const needsMyWord = cash?.needsMyWord ?? false;
  const canConfirm = (!getsItem || Boolean(photo)) && (!needsMyWord || hasCash);

  const pickPhoto = async () => {
    const [uri] = await pickImages("auto", { allowsEditing: true });
    if (uri) setPhoto(uri);
  };

  return (
    <View className="flex flex-col gap-3 border-t border-border-light pt-3">
      {perspective === "buyer" ? (
        <Text size="sm" weight="medium">
          {t("acceptedBanner")}
        </Text>
      ) : null}
      {left ? (
        <Badge
          icon={Clock}
          tone={left.isUrgent ? "red" : "slate"}
          label={left.isOver ? t("expired") : `${t("timeLeft")}: ${left.label}`}
        />
      ) : null}

      {photo ? <Image source={{ uri: photo }} className="size-20 rounded-md" /> : null}
      {getsItem ? (
        <MainButton
          size="sm"
          variant="outline"
          leftIcon={ImagePlus}
          text={t(photo ? "changePhoto" : "uploadPhoto")}
          onPress={() => void pickPhoto()}
          fullWidth
        />
      ) : null}
      {cash && needsMyWord ? (
        <Checkbox
          checked={hasCash}
          onCheckedChange={setHasCash}
          label={t("cashConfirmReceived", { amount: formatPrice(cash.amount) })}
        />
      ) : null}

      <MainButton
        size="sm"
        text={t(getsItem ? "confirmReceipt" : "confirmHandover")}
        loading={busy}
        disabled={!canConfirm}
        onPress={() => onConfirm(photo, needsMyWord ? hasCash : undefined)}
        fullWidth
      />
    </View>
  );
}
