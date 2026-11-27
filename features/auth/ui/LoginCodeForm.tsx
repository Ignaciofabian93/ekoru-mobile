import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import { colors } from "@/design/tokens";
import { ArrowLeft, ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

/**
 * The second sign-in step (WEB-20): the 6-digit code from the email. One
 * field, so iOS can offer the code from Mail and a paste lands whole.
 */
export default function LoginCodeForm({
  code,
  onCodeChange,
  onSubmit,
  onResend,
  onBack,
  notice,
  loading,
  resending,
  resendIn,
}: {
  code: string;
  onCodeChange: (value: string) => void;
  onSubmit: () => void;
  onResend: () => void;
  onBack: () => void;
  notice: string;
  loading: boolean;
  resending: boolean;
  resendIn: number;
}) {
  const { t } = useTranslation("auth");
  const canResend = resendIn === 0 && !resending;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {t("twoFactor.title")}
        </Text>
        <Text style={styles.notice} accessibilityLiveRegion="polite">
          {notice || t("twoFactor.intro")} {t("twoFactor.expiry")}
        </Text>
      </View>
      <Input
        name="code"
        label={t("twoFactor.codeLabel")}
        placeholder="000000"
        value={code}
        onChangeText={onCodeChange}
        leftIcon={ShieldCheck}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        // Longer than six so a pasted "123 456" reaches the digit filter whole.
        maxLength={12}
        autoCorrect={false}
        autoFocus
      />
      <MainButton
        text={t("twoFactor.verify")}
        onPress={onSubmit}
        loading={loading}
        disabled={code.length !== 6}
      />
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          style={styles.link}
          accessibilityRole="button"
          hitSlop={8}
        >
          <ArrowLeft size={16} color={colors.primary} />
          <Text style={styles.linkText}>{t("twoFactor.back")}</Text>
        </Pressable>
        <Pressable
          onPress={onResend}
          disabled={!canResend}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canResend }}
          hitSlop={8}
        >
          <Text style={[styles.linkText, !canResend && styles.linkDisabled]}>
            {resendIn > 0
              ? t("twoFactor.resendIn", { seconds: resendIn })
              : t("twoFactor.resend")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  header: {
    gap: 6,
  },
  title: {
    fontSize: 18,
    fontFamily: "Cabin_600SemiBold",
    color: colors.foreground,
  },
  notice: {
    fontSize: 14,
    fontFamily: "Cabin_400Regular",
    color: colors.foregroundSecondary,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  linkText: {
    fontSize: 14,
    fontFamily: "Cabin_600SemiBold",
    color: colors.primary,
  },
  linkDisabled: {
    color: colors.foregroundTertiary,
  },
});
