import { useMutation, useQuery } from "@apollo/client/react";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import MainButton from "@/components/Primitives/Button/MainButton";
import { colors } from "@/design/tokens";
import { ACCEPT_TERMS, MY_TERMS_STATUS, type TermsStatus } from "@/graphql/legal/terms";
import { apiLanguage } from "@/i18n/locale";
import { showError } from "@/lib/toast";
import useAuthStore from "@/store/useAuthStore";
import "../i18n";

/**
 * Asks a signed-in account to accept the terms in force (LEG-1): accounts
 * created before acceptance was recorded, and everyone again after the panel
 * publishes a new version. It can't be dismissed, only accepted or left by
 * signing out. It steps aside on the terms screen so they can be read.
 */
export default function TermsGate() {
  const { t, i18n } = useTranslation("legal");
  const router = useRouter();
  const pathname = usePathname();
  const seller = useAuthStore((s) => s.seller);
  const logout = useAuthStore((s) => s.logout);
  const language = apiLanguage(i18n.language);

  const { data, refetch } = useQuery<{ myTermsStatus: TermsStatus }>(MY_TERMS_STATUS, {
    variables: { language },
    skip: !seller,
    fetchPolicy: "network-only",
  });
  const [accept, { loading }] = useMutation<{ acceptTerms: TermsStatus }>(ACCEPT_TERMS);

  const status = data?.myTermsStatus;
  const onTermsScreen = pathname?.includes("terms-and-policies") ?? false;
  if (!seller || !status?.mustAccept || status.currentVersion === null || onTermsScreen) {
    return null;
  }

  const handleAccept = async () => {
    try {
      await accept({ variables: { version: status.currentVersion, language } });
    } catch (err) {
      showError({
        title: t("gate.errorTitle"),
        message: err instanceof Error ? err.message : "",
      });
    }
    await refetch();
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => undefined}>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {status.acceptedVersion ? t("gate.title") : t("gate.firstTitle")}
          </Text>
          <Text style={styles.body}>
            {t("gate.body", { version: status.currentVersion })}
          </Text>
          {status.summary ? (
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>{t("gate.summaryLabel")}</Text>
              <Text style={styles.body}>{status.summary}</Text>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/(legal)/terms-and-policies")}
            hitSlop={8}
          >
            <Text style={styles.link}>{t("gate.read")}</Text>
          </Pressable>
          <View style={styles.actions}>
            <MainButton
              text={t("gate.accept")}
              loading={loading}
              onPress={() => void handleAccept()}
            />
            <MainButton text={t("gate.signOut")} variant="ghost" onPress={() => void logout()} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 17,
    fontFamily: "Cabin_700Bold",
    color: "#2c2c2c",
  },
  body: {
    fontSize: 14,
    fontFamily: "Cabin_400Regular",
    color: "#3c3c3c",
    lineHeight: 21,
  },
  summary: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    backgroundColor: "#fafafa",
    padding: 12,
    gap: 4,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: "Cabin_600SemiBold",
    color: colors.primary,
  },
  link: {
    fontSize: 14,
    fontFamily: "Cabin_600SemiBold",
    color: colors.primary,
    textDecorationLine: "underline",
  },
  actions: {
    gap: 8,
    marginTop: 4,
  },
});
