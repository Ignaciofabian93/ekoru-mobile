import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { Send } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../../i18n";
import type { Quotation, QuoteReply } from "../../utils/quotations";

interface ReplyFormProps {
  quotation: Quotation;
  busy: boolean;
  onSend: (reply: QuoteReply) => void;
}

/** The provider's price, duration and terms, for the client to accept or decline. */
export default function ReplyForm({ quotation, busy, onSend }: ReplyFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const [price, setPrice] = useState(String(quotation.estimatedPrice ?? ""));
  const [duration, setDuration] = useState(String(quotation.estimatedDuration ?? ""));
  const [notes, setNotes] = useState(quotation.providerNotes ?? "");
  const amount = Number(price);

  const send = () =>
    onSend({
      id: quotation.id,
      estimatedPrice: amount,
      estimatedDuration: duration ? Number(duration) : undefined,
      providerNotes: notes.trim() || undefined,
    });

  return (
    <View className="mt-1.5 flex flex-col gap-3 border-t border-border-light pt-3">
      <View className="flex flex-row gap-2">
        <View className="flex-1">
          <Input
            label={t("quotes.respond.price")}
            type="number"
            keyboardType="number-pad"
            value={price}
            onChangeText={setPrice}
          />
        </View>
        <View className="flex-1">
          <Input
            label={t("quotes.respond.duration")}
            type="number"
            keyboardType="number-pad"
            value={duration}
            onChangeText={setDuration}
          />
        </View>
      </View>
      <TextArea
        label={t("quotes.respond.notes")}
        placeholder={t("quotes.respond.notesPlaceholder")}
        value={notes}
        onChangeText={setNotes}
        maxLength={1000}
      />
      <MainButton
        text={t("quotes.respond.submit")}
        leftIcon={Send}
        loading={busy}
        disabled={!(amount > 0)}
        onPress={send}
        fullWidth
      />
    </View>
  );
}
