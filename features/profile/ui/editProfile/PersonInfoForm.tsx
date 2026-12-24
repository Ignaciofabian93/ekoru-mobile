import { SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import DatePicker from "@/components/Primitives/DatePicker/DatePicker";
import Input from "@/components/Primitives/Input/Input";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { textFieldProps } from "@/utils/textFieldProps";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "./i18n";

export interface PersonFormValues {
  firstName: string;
  lastName: string;
  displayName: string;
  bio: string;
  birthday: string;
  allowExchanges: boolean;
}

interface PersonInfoFormProps {
  values: PersonFormValues;
  onChange: <K extends keyof PersonFormValues>(key: K, value: PersonFormValues[K]) => void;
}

export default function PersonInfoForm({ values, onChange }: PersonInfoFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const field = (name: Exclude<keyof PersonFormValues, "allowExchanges">) =>
    textFieldProps(name, { t, values, onChange });

  return (
    <SectionCard title={t("personalInformation")}>
      <Input {...field("firstName")} />
      <Input {...field("lastName")} />
      <Input {...field("displayName")} />
      <TextArea {...field("bio")} />
      <DatePicker
        label={t("birthday")}
        placeholder={t("birthdayPlaceholder")}
        value={values.birthday}
        onChange={(value) => onChange("birthday", value)}
        maximumDate={new Date()}
      />
      <SwitchRow
        title={t("allowExchanges")}
        description={t("allowExchangesDesc")}
        value={values.allowExchanges}
        onChange={(value) => onChange("allowExchanges", value)}
        className="px-0 py-0"
      />
    </SectionCard>
  );
}
