import BottomSheet from "@/components/Overlays/BottomSheet/BottomSheet";
import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import { useSeller } from "@/store/useAuthStore";
import { isEmailValid } from "@/utils/regexValidations";
import { getSellerName } from "@/utils/seller";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { Attendee } from "../hooks/useEventRegistrations";
import { NAMESPACE } from "../i18n";
import type { CommunityEvent } from "../types";

interface ReservationSheetProps {
  event: CommunityEvent;
  loading: boolean;
  onConfirm: (attendee: Attendee) => void;
  onClose: () => void;
}

/** Takes a place in an event; someone without an account can too. */
export default function ReservationSheet({ event, loading, onConfirm, onClose }: ReservationSheetProps) {
  const { t } = useTranslation(NAMESPACE);
  const seller = useSeller();
  const [name, setName] = useState(getSellerName(seller));
  const [email, setEmail] = useState(seller?.email ?? "");

  return (
    <BottomSheet
      isOpen
      onClose={onClose}
      title={event.title}
      footer={
        <MainButton
          text={t("events.form.confirm")}
          fullWidth
          loading={loading}
          disabled={name.trim().length < 2 || !isEmailValid(email.trim())}
          onPress={() => onConfirm({ name, email })}
        />
      }
    >
      <View className="flex flex-col gap-4">
        <Text size="sm" color="secondary" className="leading-5">
          {event.content}
        </Text>
        <Text size="sm">{t("events.reserveIntro")}</Text>
        <Input label={t("events.form.name")} value={name} onChangeText={setName} maxLength={120} />
        <Input
          label={t("events.form.email")}
          type="email"
          value={email}
          onChangeText={setEmail}
          maxLength={120}
        />
      </View>
    </BottomSheet>
  );
}
