import EmptyState, { type EmptyStateProps } from "@/components/Feedback/EmptyState/EmptyState";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import { cn } from "@/utils/cn";
import { CloudOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface LoadErrorProps extends Pick<EmptyStateProps, "fill" | "className"> {
  /** What could not load. */
  title?: string;
  onRetry: () => unknown;
}

export default function LoadError({ title, onRetry, ...rest }: LoadErrorProps) {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon={CloudOff}
      tone="slate"
      title={title ?? t("common.loadFailed")}
      description={t("common.loadFailedHint")}
      action={{ label: t("common.retry"), onPress: () => void onRetry() }}
      {...rest}
    />
  );
}

/** The same in one line, for a part of a screen. */
export function LoadErrorLine({ onRetry, className }: Pick<LoadErrorProps, "onRetry" | "className">) {
  const { t } = useTranslation();

  return (
    <View className={cn("mx-2 flex flex-row flex-wrap items-center gap-x-2", className)}>
      <Text size="sm" color="secondary">
        {t("common.loadFailed")}
      </Text>
      <TextLink label={t("common.retry")} onPress={() => void onRetry()} underlined />
    </View>
  );
}
