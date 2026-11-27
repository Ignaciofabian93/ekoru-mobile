import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors } from "@/design/tokens";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, Switch, View } from "react-native";
import useTwoFactorAuth from "../../hooks/useTwoFactorAuth";
import { NAMESPACE } from "./i18n";

/**
 * Two-step verification (WEB-20). This used to save a flag on the phone that
 * nothing read; it now drives the account setting the gateway enforces.
 */
export default function SecuritySection() {
  const { t } = useTranslation(NAMESPACE);
  const { enabled, biometric, biometricsAvailable, busy, toggleTwoFactor, toggleBiometric } =
    useTwoFactorAuth();

  return (
    <View style={{ marginTop: 24 }}>
      <Title level="h6" style={{ color: "#2f2f2f" }}>
        {t("security.title")}
      </Title>
      <View style={styles.card}>
        <View style={[styles.row, enabled && styles.rowBorder]}>
          <View style={styles.label}>
            <Text>{t("security.twoFactorAuth")}</Text>
            <Text style={styles.description}>{t("security.twoFactorDescription")}</Text>
          </View>
          {busy === "twoFactor" ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Switch
              value={enabled}
              onValueChange={toggleTwoFactor}
              disabled={busy !== null}
              accessibilityLabel={t("security.twoFactorAuth")}
              trackColor={{ true: colors.primaryHover, false: "#ccc" }}
              thumbColor={colors.primary}
            />
          )}
        </View>

        {enabled && biometricsAvailable && (
          <View style={styles.row}>
            <View style={styles.label}>
              <Text>{t("security.biometric")}</Text>
              <Text style={styles.description}>{t("security.biometricDescription")}</Text>
            </View>
            {busy === "biometric" ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Switch
                value={biometric}
                onValueChange={toggleBiometric}
                disabled={busy !== null}
                accessibilityLabel={t("security.biometric")}
                trackColor={{ true: colors.primaryHover, false: "#ccc" }}
                thumbColor={colors.primary}
              />
            )}
          </View>
        )}

        {enabled && !biometricsAvailable && (
          <Text style={[styles.description, styles.note]}>
            {t("security.biometricUnavailable")}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e5e7eb",
  },
  label: {
    flex: 1,
    gap: 2,
  },
  description: {
    fontSize: 12,
    color: "#777",
  },
  note: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
});
