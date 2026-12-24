import IconButton from "@/components/Primitives/Button/IconButton";
import { colors } from "@/design/tokens";
import { Send } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TextInput, View } from "react-native";

const MAX_LENGTH = 2000;

interface ComposerProps {
  sending: boolean;
  /** True when it went through: a failed one stays written. */
  onSend: (body: string) => Promise<boolean>;
}

export default function Composer({ sending, onSend }: ComposerProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const body = draft.trim();

  const submit = async () => {
    if (await onSend(body)) setDraft("");
  };

  return (
    <View className="flex flex-row items-end gap-2">
      <TextInput
        value={draft}
        onChangeText={setDraft}
        placeholder={t("chat.placeholder")}
        placeholderTextColor={colors.inputPlaceholder}
        accessibilityLabel={t("chat.messageLabel")}
        multiline
        maxLength={MAX_LENGTH}
        className="max-h-30 min-h-10 flex-1 rounded-xl border border-border bg-background px-3 py-2 text-base font-normal text-foreground"
      />
      <IconButton
        icon={Send}
        variant="primary"
        label={t("chat.send")}
        onPress={() => void submit()}
        loading={sending}
        disabled={!body}
      />
    </View>
  );
}
