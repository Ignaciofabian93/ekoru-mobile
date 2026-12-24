import { colors } from "@/design/tokens";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

interface LoadingProps {
  /** Centers in all the space left; off, it only takes its own height. */
  fill?: boolean;
}

export default function Loading({ fill = false }: LoadingProps) {
  const { t } = useTranslation();

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t("common.loading")}
      className={clsx("flex items-center justify-center py-10", fill && "grow")}
    >
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}
