import Checkbox from "@/components/Primitives/Checkbox/Checkbox";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../../i18n";
import type { RegisterStepProps } from "./types";

export default function SecurityStep({ form, field }: RegisterStepProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <>
      <Input {...field("password")} type="password" />
      <Input {...field("confirmPassword")} type="password" />
      <View className="flex flex-row items-center gap-2.5">
        <Checkbox checked={form.termsAccepted} onCheckedChange={form.setTermsAccepted} />
        <Text size="sm" className="flex-1 leading-5">
          {t("termsAcceptLabel")}{" "}
          <Text
            size="sm"
            weight="bold"
            color="primary"
            accessibilityRole="link"
            onPress={() => navigate("/(legal)/terms-and-policies")}
            className="underline"
          >
            {t("termsAcceptLink")}
          </Text>
        </Text>
      </View>
    </>
  );
}
