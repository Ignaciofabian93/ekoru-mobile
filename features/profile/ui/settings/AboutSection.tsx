import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import Constants from "expo-constants";
import { FileText, Info } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "./i18n";

export default function AboutSection() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <ListGroup title={t("about.title")}>
      <ListRow
        icon={Info}
        title={t("about.version")}
        trailing={<Text color="tertiary">{Constants.expoConfig?.version ?? "—"}</Text>}
      />
      <ListRow
        icon={FileText}
        title={t("about.termsOfService")}
        onPress={() => navigate("/(legal)/terms-and-policies")}
      />
    </ListGroup>
  );
}
