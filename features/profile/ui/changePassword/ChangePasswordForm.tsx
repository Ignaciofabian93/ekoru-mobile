import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import { Sprout } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useChangePassword from "../../hooks/useChangePassword";
import { NAMESPACE } from "./i18n";
import PasswordStrengthMeter from "./PasswordStrengthMeter";

export default function ChangePasswordForm() {
  const { t } = useTranslation(NAMESPACE);
  const form = useChangePassword();
  const isMismatch = form.confirmPassword.length > 0 && form.newPassword !== form.confirmPassword;

  return (
    <SectionCard>
      <Text size="sm" color="secondary" className="leading-5">
        {t("hint")}
      </Text>
      <Input
        label={t("current")}
        placeholder={t("currentPlaceholder")}
        value={form.currentPassword}
        onChangeText={form.setCurrentPassword}
        type="password"
      />
      <View className="flex flex-col gap-2">
        <Input
          label={t("new")}
          placeholder={t("newPlaceholder")}
          value={form.newPassword}
          onChangeText={form.setNewPassword}
          type="password"
        />
        <PasswordStrengthMeter password={form.newPassword} />
      </View>
      <Input
        label={t("confirm")}
        placeholder={t("confirmPlaceholder")}
        value={form.confirmPassword}
        onChangeText={form.setConfirmPassword}
        type="password"
        errorMessage={isMismatch ? t("confirmPasswordError") : undefined}
      />
      <MainButton
        text={t("update")}
        onPress={form.handleSubmit}
        loading={form.loading}
        rightIcon={Sprout}
        size="lg"
        fullWidth
      />
    </SectionCard>
  );
}
