import LoadError from "@/components/Feedback/LoadError/LoadError";
import Loading from "@/components/Feedback/Loading/Loading";
import Notice from "@/components/Feedback/Notice/Notice";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import type { Tone } from "@/design/tokens";
import {
  Building2,
  CircleAlert,
  CircleCheck,
  ExternalLink,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import usePayoutSetup, { type StorePaymentSetup } from "../hooks/usePayoutSetup";
import { NAMESPACE } from "../i18n";

const STATES = {
  connected: { icon: CircleCheck, tone: "emerald" },
  reconnect: { icon: CircleAlert, tone: "red" },
  disconnected: { icon: Wallet, tone: "amber" },
} as const satisfies Record<string, { icon: LucideIcon; tone: Tone }>;

/** Where the payments of a business's buyers land. */
export default function PayoutSetupScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { isBusiness, setup, loading, refetch, openOnWeb } = usePayoutSetup();

  return (
    <MainLayout>
      <GradientHeader icon={Wallet} tone="teal" title={t("payouts.title")} subtitle={t("payouts.subtitle")} />
      <PageBody>
        {!isBusiness ? (
          <Notice icon={Building2} description={t("payouts.businessOnly")} />
        ) : setup ? (
          <PayoutAccount setup={setup} onOpen={openOnWeb} />
        ) : loading ? (
          <Loading fill />
        ) : (
          <LoadError fill onRetry={refetch} />
        )}
      </PageBody>
    </MainLayout>
  );
}

interface PayoutAccountProps {
  setup: StorePaymentSetup;
  onOpen: () => Promise<void>;
}

function PayoutAccount({ setup, onOpen }: PayoutAccountProps) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const state = setup.connected ? "connected" : setup.needsReconnect ? "reconnect" : "disconnected";
  const percent = new Intl.NumberFormat(i18n.language, {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(setup.commissionRate);

  return (
    <SectionCard
      {...STATES[state]}
      title={t(`payouts.status.${state}`)}
      description={setup.accountId ? t("payouts.account", { id: setup.accountId }) : undefined}
    >
      <Text className="leading-6">{t(`payouts.explain.${state}`)}</Text>
      <Text size="sm" color="secondary">
        {t("payouts.commission", { percent })}
      </Text>
      <MainButton
        text={t(state === "connected" ? "payouts.manageOnWeb" : "payouts.connectOnWeb")}
        variant={state === "connected" ? "outline" : "primary"}
        rightIcon={ExternalLink}
        onPress={() => void onOpen()}
        fullWidth
      />
      <Text size="sm" color="secondary">
        {t("payouts.webNote")}
      </Text>
    </SectionCard>
  );
}
