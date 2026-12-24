import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import OptionCard from "@/components/Patterns/OptionCard/OptionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { useLocalSearchParams } from "expo-router";
import { CircleAlert, LifeBuoy, Undo2, type LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useDealProblem, { SOLUTIONS } from "../hooks/useDealProblem";
import { NAMESPACE } from "../i18n";

const ICONS: Record<(typeof SOLUTIONS)[number], LucideIcon> = { cancel: Undo2, dispute: LifeBuoy };

export default function DealProblemScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { solution, setSolution, reason, setReason, canSend, isSending, send } = useDealProblem(Number(id));

  return (
    <MainLayout
      footer={
        <MainButton
          text={t("problem.send")}
          size="lg"
          fullWidth
          disabled={!canSend}
          loading={isSending}
          onPress={() => void send()}
        />
      }
    >
      <GradientHeader
        icon={CircleAlert}
        tone="coral"
        title={t("problem.deal", { id })}
        subtitle={t("problem.title")}
      />
      <PageBody>
        <TextArea
          label={t("reason")}
          placeholder={t("problem.placeholder")}
          value={reason}
          onChangeText={setReason}
          maxLength={500}
        />
        {SOLUTIONS.map((option) => (
          <OptionCard
            key={option}
            icon={ICONS[option]}
            title={t(`problem.${option}`)}
            description={t(`problem.${option}Hint`)}
            selected={option === solution}
            onPress={() => setSolution(option)}
          />
        ))}
      </PageBody>
    </MainLayout>
  );
}
