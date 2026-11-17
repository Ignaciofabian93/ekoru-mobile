import { useQuery } from "@apollo/client/react";
import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import MainButton from "@/components/Primitives/Button/MainButton";
import { colors } from "@/design/tokens";
import { CURRENT_TERMS, type TermsDocument } from "@/graphql/legal/terms";
import "../i18n";

/**
 * The Terms and Policies in force, from the API (LEG-1). The panel edits and
 * publishes them, so the app no longer carries its own copy (which had fallen
 * behind the web). Blocks are plain text; nothing is rendered as markup.
 */
export default function TermsAndPoliciesScreen() {
  const { t, i18n } = useTranslation("legal");
  const { bottom } = useSafeAreaInsets();
  const language = (i18n.language || "es").slice(0, 2);

  const { data, loading, refetch } = useQuery<{ currentTerms: TermsDocument | null }>(
    CURRENT_TERMS,
    { variables: { language: language.toUpperCase() }, fetchPolicy: "cache-and-network" },
  );
  const terms = data?.currentTerms ?? null;

  if (loading && !terms) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!terms) {
    return (
      <View style={[styles.container, styles.center, { gap: 16 }]}>
        <Text style={styles.body}>{t("unavailable")}</Text>
        <MainButton text={t("retry")} variant="outline" onPress={() => void refetch()} />
      </View>
    );
  }

  const since = new Intl.DateTimeFormat(language, {
    dateStyle: "long",
    timeZone: "America/Santiago",
  }).format(new Date(terms.publishedAt));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: bottom + 32 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.docTitle}>{terms.title}</Text>
      <Text style={styles.meta}>{t("version", { version: terms.version, date: since })}</Text>
      {terms.blocks.map((block, i) => {
        if (block.kind === "HEADING") {
          return (
            <Text key={i} style={styles.sectionTitle} accessibilityRole="header">
              {block.text}
            </Text>
          );
        }
        if (block.kind === "SUBHEADING") {
          return (
            <Text key={i} style={styles.subsectionTitle}>
              {block.text}
            </Text>
          );
        }
        if (block.kind === "LIST_ITEM") {
          return (
            <View key={i} style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{block.text}</Text>
            </View>
          );
        }
        return (
          <Text key={i} style={styles.body}>
            {block.text}
          </Text>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 20,
    gap: 8,
  },
  docTitle: {
    fontSize: 18,
    fontFamily: "Cabin_700Bold",
    color: "#2c2c2c",
  },
  meta: {
    fontSize: 12,
    fontFamily: "Cabin_400Regular",
    color: "#6b6b6b",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Cabin_700Bold",
    color: colors.primary,
    marginTop: 16,
  },
  subsectionTitle: {
    fontSize: 14,
    fontFamily: "Cabin_600SemiBold",
    color: "#2c2c2c",
    marginTop: 8,
  },
  body: {
    fontSize: 14,
    fontFamily: "Cabin_400Regular",
    color: "#3c3c3c",
    lineHeight: 22,
  },
  bulletRow: {
    flexDirection: "row",
    gap: 8,
    paddingLeft: 4,
  },
  bullet: {
    fontSize: 14,
    color: colors.primary,
    lineHeight: 22,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Cabin_400Regular",
    color: "#3c3c3c",
    lineHeight: 22,
  },
});
