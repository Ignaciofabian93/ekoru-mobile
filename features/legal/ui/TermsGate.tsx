import MainButton from "@/components/Primitives/Button/MainButton";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { ACCEPT_TERMS, MY_TERMS_STATUS, type TermsStatus } from "@/graphql/legal/terms";
import useApiLanguage from "@/hooks/useApiLanguage";
import useAppRouter from "@/hooks/useAppRouter";
import useSignOut from "@/hooks/useSignOut";
import { attempt } from "@/lib/errors";
import { useSeller } from "@/store/useAuthStore";
import { useMutation, useQuery } from "@apollo/client/react";
import { usePathname } from "expo-router";
import { useTranslation } from "react-i18next";
import { Modal, View } from "react-native";
import { NAMESPACE } from "../i18n";

/** Asks the signed-in seller to accept the terms in force: they accept, or sign out. */
export default function TermsGate() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const pathname = usePathname();
  const seller = useSeller();
  const { signOut, isSigningOut } = useSignOut();
  const language = useApiLanguage();

  const { data, refetch } = useQuery<{ myTermsStatus: TermsStatus }>(MY_TERMS_STATUS, {
    variables: { language },
    skip: !seller,
    fetchPolicy: "network-only",
  });
  const [accept, { loading }] = useMutation<{ acceptTerms: TermsStatus }>(ACCEPT_TERMS);

  const status = data?.myTermsStatus;
  // It steps aside while they read them.
  const isReading = pathname.includes("terms-and-policies");
  if (!seller || !status?.mustAccept || status.currentVersion === null || isReading) return null;

  const { currentVersion: version, acceptedVersion, summary } = status;

  const handleAccept = async () => {
    await attempt(() => accept({ variables: { version, language } }), t("gate.errorTitle"));
    await refetch();
  };

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={() => undefined}>
      <View className="flex flex-1 flex-col justify-center bg-black/55 p-6">
        <View className="flex flex-col gap-3 rounded-2xl bg-surface p-5" accessibilityViewIsModal>
          <Title level="h2" size="h5" weight="bold">
            {t(acceptedVersion ? "gate.title" : "gate.firstTitle")}
          </Title>
          <Text size="sm" className="leading-5.5">
            {t("gate.body", { version })}
          </Text>
          {summary ? (
            <View className="flex flex-col gap-1 rounded-lg border border-border-light bg-background p-3">
              <Text size="xs" weight="semibold" color="primary">
                {t("gate.summaryLabel")}
              </Text>
              <Text size="sm" className="leading-5.5">
                {summary}
              </Text>
            </View>
          ) : null}
          <TextLink
            label={t("gate.read")}
            onPress={() => navigate("/(legal)/terms-and-policies")}
            underlined
          />
          <View className="mt-1 flex flex-col gap-2">
            <MainButton text={t("gate.accept")} loading={loading} onPress={() => void handleAccept()} />
            <MainButton
              text={t("gate.signOut")}
              variant="ghost"
              loading={isSigningOut}
              onPress={() => void signOut()}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
