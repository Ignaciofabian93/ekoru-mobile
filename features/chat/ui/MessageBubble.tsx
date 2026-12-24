import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useConfirm from "@/hooks/useConfirm";
import { formatDate } from "@/utils/formatDate";
import clsx from "clsx";
import { Lock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import type { ChatMessage } from "../types";

interface MessageBubbleProps {
  message: ChatMessage;
  onReport: () => void;
}

/** A message; holding the other person's offers to report it. */
export default function MessageBubble({ message, onReport }: MessageBubbleProps) {
  const { t, i18n } = useTranslation();
  const confirm = useConfirm();
  const { body, mine, masked, kind, createdAt } = message;

  if (kind === "SYSTEM") {
    return (
      <Text size="xs" color="secondary" align="center" className="px-6 py-1">
        {body}
      </Text>
    );
  }

  const report = async () => {
    const isSure = await confirm({
      title: t("chat.report"),
      message: t("chat.reportConfirm"),
      confirmLabel: t("chat.report"),
      destructive: true,
    });
    if (isSure) onReport();
  };

  return (
    <Pressable
      onLongPress={mine ? undefined : () => void report()}
      accessibilityActions={mine ? undefined : [{ name: "longpress", label: t("chat.report") }]}
      onAccessibilityAction={() => void report()}
      className={clsx(
        "flex max-w-[82%] flex-col gap-0.5",
        mine ? "items-end self-end" : "items-start self-start",
      )}
    >
      {mine ? (
        <SoftGradient className="rounded-xl rounded-br border-0 px-3 py-2">
          <Text color="white">{body}</Text>
        </SoftGradient>
      ) : (
        <View className="rounded-xl rounded-bl border border-border-light bg-surface px-3 py-2">
          <Text>{body}</Text>
        </View>
      )}
      <View className="flex flex-row items-center gap-1.5 px-1">
        <Text size="xs" color="tertiary">
          {formatDate(createdAt, i18n.language, "time")}
        </Text>
        {masked ? (
          <View className="flex flex-row items-center gap-1">
            <Lock size={10} color={colors.foregroundTertiary} />
            <Text size="xs" color="tertiary">
              {t("chat.masked")}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
