import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import OptionCard from "@/components/Patterns/OptionCard/OptionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { useLocalSearchParams } from "expo-router";
import { Flag } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useReport, { REASONS, type ReportTarget } from "../hooks/useReport";
import { NAMESPACE } from "../i18n";

export default function ReportScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { type, id, name } = useLocalSearchParams<{ type: ReportTarget; id: string; name: string }>();
  const { reason, setReason, details, setDetails, canSend, isSending, send } = useReport(type, id);

  return (
    <MainLayout
      footer={
        <MainButton
          text={t("report.send")}
          size="lg"
          fullWidth
          disabled={!canSend}
          loading={isSending}
          onPress={() => void send()}
        />
      }
    >
      <GradientHeader icon={Flag} tone="coral" title={name} subtitle={t("report.title")} />
      <PageBody>
        <Text color="secondary" className="leading-5.5">
          {t("report.intro")}
        </Text>
        {REASONS.map((option) => (
          <OptionCard
            key={option}
            title={t(`report.reasons.${option}`)}
            description={t(`report.hints.${option}`)}
            selected={option === reason}
            onPress={() => setReason(option)}
          />
        ))}
        <TextArea
          label={t("report.details")}
          placeholder={t("report.detailsPlaceholder")}
          value={details}
          onChangeText={setDetails}
          maxLength={1000}
        />
      </PageBody>
    </MainLayout>
  );
}
