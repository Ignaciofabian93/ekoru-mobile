import { useTranslation } from "react-i18next";

import { apiLanguage } from "@/i18n/locale";

/** The reader's language, as the API spells it. */
export default function useApiLanguage() {
  const { i18n } = useTranslation();
  return apiLanguage(i18n.language);
}
