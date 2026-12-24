import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { Clock, Leaf, Mail } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Linking } from "react-native";
import { SUPPORT_EMAIL } from "../constants/support";
import { NAMESPACE } from "../i18n";
import ContactForm from "../ui/ContactForm";

export default function ContactScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <MainLayout>
      <GradientHeader icon={Leaf} title={t("title")} subtitle={t("subtitle")} />
      <PageBody>
        <ContactForm />
        <ListGroup title={t("info.title")}>
          <ListRow
            icon={Mail}
            title={t("form.email")}
            description={SUPPORT_EMAIL}
            onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
          />
          <ListRow icon={Clock} tone="cyan" title={t("info.responseTime")} />
        </ListGroup>
      </PageBody>
    </MainLayout>
  );
}
