import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import { CalendarCheck, CalendarPlus, FileCheck, FileText } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const KINDS = {
  booking: {
    icon: CalendarPlus,
    sentIcon: CalendarCheck,
    action: "detail.booking.viewBookings",
    href: "/(profile)/bookings",
  },
  quote: {
    icon: FileText,
    sentIcon: FileCheck,
    action: "detail.quote.viewQuotes",
    href: "/(profile)/quotes",
  },
} as const;

interface RequestCardProps {
  kind: keyof typeof KINDS;
  serviceName: string;
  isSent: boolean;
  isValid: boolean;
  loading: boolean;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** A request to a provider. It opens in the page: on iOS the date picker is a modal, and two can't stack. */
export default function RequestCard({
  kind,
  serviceName,
  isSent,
  isValid,
  loading,
  onSubmit,
  onClose,
  children,
}: RequestCardProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const { icon, sentIcon, action, href } = KINDS[kind];

  if (isSent) {
    return (
      <SectionCard>
        <EmptyState
          icon={sentIcon}
          title={t(`detail.${kind}.sentTitle`)}
          description={t(`detail.${kind}.sentBody`)}
          action={{ label: t(action), onPress: () => navigate(href, onClose) }}
          className="px-2 py-4"
        />
      </SectionCard>
    );
  }

  return (
    <SectionCard icon={icon} title={t(`detail.${kind}.title`)}>
      <Text size="sm" color="secondary" className="leading-5">
        {t(`detail.${kind}.intro`, { service: serviceName })}
      </Text>
      {children}
      <Text size="xs" color="secondary" className="leading-4.5">
        {t(`detail.${kind}.disclaimer`)}
      </Text>
      <ButtonRow>
        <MainButton
          text={t(`detail.${kind}.cancel`)}
          variant="outline"
          fullWidth
          disabled={loading}
          onPress={onClose}
        />
        <MainButton
          text={t(`detail.${kind}.submit`)}
          fullWidth
          loading={loading}
          disabled={!isValid}
          onPress={onSubmit}
        />
      </ButtonRow>
    </SectionCard>
  );
}
