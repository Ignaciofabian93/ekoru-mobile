import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import { ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import ChangePasswordForm from "../ui/changePassword/ChangePasswordForm";
import { NAMESPACE } from "../ui/changePassword/i18n";

export default function ChangePasswordScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <MainLayout>
      <GradientHeader icon={ShieldCheck} title={t("header.title")} subtitle={t("header.subtitle")} />
      <PageBody>
        <ChangePasswordForm />
      </PageBody>
    </MainLayout>
  );
}
