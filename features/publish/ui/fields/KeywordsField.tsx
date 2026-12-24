import Input from "@/components/Primitives/Input/Input";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";

interface KeywordsFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/** Words that help find a listing, split by commas. */
export default function KeywordsField({ value, onChange }: KeywordsFieldProps) {
  const { t } = useTranslation(NAMESPACE);
  return (
    <Input
      label={t("form.keywords")}
      placeholder={t("form.keywordsPlaceholder")}
      value={value}
      onChangeText={onChange}
      autoCapitalize="none"
      maxLength={300}
    />
  );
}
