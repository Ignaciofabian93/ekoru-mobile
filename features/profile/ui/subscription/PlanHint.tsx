import { Text } from "@/components/Primitives/Text/Text";
import { formatDate } from "@/utils/formatDate";
import { useTranslation } from "react-i18next";
import type { PlanChange } from "../../utils/plans";
import { NAMESPACE } from "./i18n";

interface PlanHintProps {
  change: PlanChange | null;
  /** When the current plan ends. */
  endDate?: string | null;
}

/** What happens to the current plan with this one, if there is a paid one. */
export default function PlanHint({ change, endDate }: PlanHintProps) {
  const { t, i18n } = useTranslation(NAMESPACE);

  if (!change || change === "start") return null;

  return (
    <Text size="sm" color="secondary" className="leading-5">
      {t(`hint.${change}`, { date: formatDate(endDate, i18n.language, "long") })}
    </Text>
  );
}
