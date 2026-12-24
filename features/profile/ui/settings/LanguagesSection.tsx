import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { LANGUAGE_STORAGE_KEY, LANGUAGES_AVAILABLE, type SupportedLanguage } from "@/constants/settings";
import { storageSet } from "@/lib/storage";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "./i18n";

export default function LanguagesSection() {
  const { t, i18n } = useTranslation(NAMESPACE);

  const choose = (code: SupportedLanguage) => {
    void i18n.changeLanguage(code);
    storageSet(LANGUAGE_STORAGE_KEY, code);
  };

  return (
    <ListGroup title={t("language")}>
      {LANGUAGES_AVAILABLE.map(({ code, name }) => (
        <ListRow key={code} title={name} selected={i18n.language === code} onPress={() => choose(code)} />
      ))}
    </ListGroup>
  );
}
