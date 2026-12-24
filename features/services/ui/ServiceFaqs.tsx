import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import { Text } from "@/components/Primitives/Text/Text";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { ServiceFaq } from "../hooks/useService";
import { NAMESPACE } from "../i18n";

export default function ServiceFaqs({ faqs }: { faqs: ServiceFaq[] }) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <SectionCard title={t("detail.faqs.title")}>
      {faqs.map(({ id, question, answer }) => (
        <View key={id} className="flex flex-col gap-1">
          <Text size="sm" weight="semibold">
            {question}
          </Text>
          <Text size="sm" color="secondary" className="leading-5">
            {answer}
          </Text>
        </View>
      ))}
    </SectionCard>
  );
}
