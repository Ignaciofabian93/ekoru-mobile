import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import useBackHandler from "@/hooks/useBackHandler";
import { useIsFocused } from "expo-router";
import { ArrowLeft, ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

interface LoginCodeFormProps {
  code: string;
  onCodeChange: (value: string) => void;
  onSubmit: () => void;
  onResend: () => void;
  onBack: () => void;
  notice: string;
  loading: boolean;
  resending: boolean;
  /** Seconds left before another code can be sent. */
  resendIn: number;
}

/** The second step of signing in: the 6 digits from the email, in one field so they paste whole. */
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
}: LoginCodeFormProps) {
  const { t } = useTranslation(NAMESPACE);
  useBackHandler(useIsFocused(), onBack);

  return (
    <View className="flex flex-col gap-5">
      <View className="flex flex-col gap-1.5">
        <Title level="h2" size="h5" weight="semibold">
          {t("twoFactor.title")}
        </Title>
        <Text size="sm" color="secondary" accessibilityLiveRegion="polite">
          {notice || t("twoFactor.intro")} {t("twoFactor.expiry")}
        </Text>
      </View>
      <Input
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
        size="lg"
        fullWidth
      />
      <View className="flex flex-row items-center justify-between">
        <TextLink label={t("twoFactor.back")} onPress={onBack} icon={ArrowLeft} />
        <TextLink
          label={resendIn > 0 ? t("twoFactor.resendIn", { seconds: resendIn }) : t("twoFactor.resend")}
          onPress={onResend}
          disabled={resendIn > 0 || resending}
        />
      </View>
    </View>
  );
}
