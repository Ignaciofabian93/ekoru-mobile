import LoadError from "@/components/Feedback/LoadError/LoadError";
import Loading from "@/components/Feedback/Loading/Loading";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { CURRENT_TERMS, type TermsDocument } from "@/graphql/legal/terms";
import useApiLanguage from "@/hooks/useApiLanguage";
import { formatDate } from "@/utils/formatDate";
import { useQuery } from "@apollo/client/react";
import { ScrollText } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

/** The terms in force, as the panel publishes them. */
export default function TermsAndPoliciesScreen() {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { data, loading, refetch } = useQuery<{ currentTerms: TermsDocument | null }>(CURRENT_TERMS, {
    variables: { language: useApiLanguage() },
    fetchPolicy: "cache-and-network",
  });
  const terms = data?.currentTerms;

  if (!terms) {
    return (
      <MainLayout>
        {loading ? <Loading fill /> : <LoadError fill title={t("unavailable")} onRetry={refetch} />}
      </MainLayout>
    );
  }

  const since = formatDate(terms.publishedAt, i18n.language, "long", "America/Santiago");

  return (
    <MainLayout>
      <GradientHeader icon={ScrollText} title={t("screenTitle")} subtitle={terms.title} />
      <PageBody>
        <SectionCard className="gap-2">
          <Text size="xs" color="secondary">
            {t("version", { version: terms.version, date: since })}
          </Text>
          {terms.blocks.map((block, index) => (
            <TermsBlock key={index} {...block} />
          ))}
        </SectionCard>
      </PageBody>
    </MainLayout>
  );
}

function TermsBlock({ kind, text }: TermsDocument["blocks"][number]) {
  if (kind === "HEADING") {
    return (
      <Title level="h2" size="h6" weight="bold" color="primary" className="mt-4">
        {text}
      </Title>
    );
  }
  if (kind === "SUBHEADING") {
    return (
      <Title level="h3" size="h6" weight="semibold" className="mt-2">
        {text}
      </Title>
    );
  }
  const paragraph = (
    <Text size="sm" className="shrink leading-5.5">
      {text}
    </Text>
  );
  if (kind !== "LIST_ITEM") return paragraph;
  return (
    <View className="flex flex-row gap-2 pl-1">
      <Text size="sm" color="primary" className="leading-5.5">
        •
      </Text>
      {paragraph}
    </View>
  );
}
