import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import { Settings } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import AboutSection from "../ui/settings/AboutSection";
import AccountSection from "../ui/settings/AccountSection";
import { NAMESPACE } from "../ui/settings/i18n";
import LanguagesSection from "../ui/settings/LanguagesSection";
import NotificationsSection from "../ui/settings/NotificationsSection";
import PrivacySection from "../ui/settings/PrivacySection";
import SecuritySection from "../ui/settings/SecuritySection";

export default function SettingsScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <MainLayout>
      <GradientHeader icon={Settings} tone="teal" title={t("header.title")} subtitle={t("header.subtitle")} />
      <PageBody className="gap-7">
        <NotificationsSection />
        <PrivacySection />
        <SecuritySection />
        <LanguagesSection />
        <AboutSection />
        <AccountSection />
      </PageBody>
    </MainLayout>
  );
}
