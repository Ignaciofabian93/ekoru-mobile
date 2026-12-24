import { MainLayout } from "@/components/Layout";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import useAppRouter from "@/hooks/useAppRouter";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NAMESPACE } from "../i18n";

interface AuthLayoutProps {
  subtitle: string;
  /** Leads to the other form: "No account? Sign up". */
  prompt: { question: string; action: string; onPress: () => void };
  /** Offers to go on without an account. */
  canSkip?: boolean;
  children: ReactNode;
}

/** The logo and headline over a sign-in form. */
export default function AuthLayout({ subtitle, prompt, canSkip = false, children }: AuthLayoutProps) {
  const { t } = useTranslation(NAMESPACE);
  const { goToTab } = useAppRouter();
  const { top } = useSafeAreaInsets();

  return (
    <MainLayout className="bg-surface">
      <View className="flex grow flex-col justify-center gap-8 px-7 pb-10" style={{ paddingTop: top + 40 }}>
        <View className="flex flex-col items-center gap-1.5">
          <Image
            source={require("@/assets/images/logo.png")}
            className="mb-1 h-20 w-60"
            resizeMode="contain"
          />
          <Title level="h1" size="h4" weight="bold" color="primary" align="center">
            {t("headline")}
          </Title>
          <Text weight="semibold" align="center">
            {subtitle}
          </Text>
        </View>

        {children}

        {canSkip ? (
          <View className="flex flex-row items-center gap-3">
            <View className="h-px flex-1 bg-slate-200" />
            <Text size="sm" weight="medium" color="tertiary">
              {t("or")}
            </Text>
            <View className="h-px flex-1 bg-slate-200" />
          </View>
        ) : null}

        <View className="flex flex-col items-center gap-5">
          <View className="flex flex-row flex-wrap items-center justify-center gap-x-1.5">
            <Text weight="medium">{prompt.question}</Text>
            <TextLink label={prompt.action} onPress={prompt.onPress} size="base" />
          </View>
          {canSkip ? (
            <TextLink label={t("goBackHome")} onPress={() => goToTab()} className="self-center" />
          ) : null}
        </View>
      </View>
    </MainLayout>
  );
}
