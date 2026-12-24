import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LOGO = require("@/assets/images/logo.png");

interface ErrorScreenProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

/** Takes the whole screen when a page crashes or doesn't exist. */
export default function ErrorScreen({ title, message, onRetry }: ErrorScreenProps) {
  const { t } = useTranslation();
  const { goToTab } = useAppRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex flex-1 flex-col items-center justify-center gap-3 px-8">
        <Image source={LOGO} className="mb-4 h-18 w-40 opacity-50" resizeMode="contain" />
        <Title level="h1" size="h3" align="center">
          {title}
        </Title>
        <Text align="center" color="secondary" className="mb-2 leading-5.5">
          {message}
        </Text>
        {onRetry ? <MainButton text={t("common.retry")} onPress={onRetry} fullWidth /> : null}
        <MainButton
          text={t("common.goHome")}
          onPress={() => goToTab()}
          variant={onRetry ? "ghost" : "primary"}
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}
