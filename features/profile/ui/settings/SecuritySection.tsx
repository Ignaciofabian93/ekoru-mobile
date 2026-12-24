import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import { Fingerprint, LockKeyhole, ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useAppLockSetting from "../../hooks/useAppLockSetting";
import useTwoFactorAuth from "../../hooks/useTwoFactorAuth";
import { NAMESPACE } from "./i18n";

export default function SecuritySection() {
  const { t } = useTranslation(NAMESPACE);
  const { enabled, biometric, biometricsAvailable, busy, toggleTwoFactor, toggleBiometric } =
    useTwoFactorAuth();
  const appLock = useAppLockSetting();

  return (
    <ListGroup
      title={t("security.title")}
      hint={enabled && !biometricsAvailable ? t("security.biometricUnavailable") : undefined}
    >
      <SwitchRow
        icon={ShieldCheck}
        title={t("security.twoFactorAuth")}
        description={t("security.twoFactorDescription")}
        value={enabled}
        onChange={toggleTwoFactor}
        loading={busy === "twoFactor"}
        disabled={busy !== null}
      />
      {enabled && biometricsAvailable ? (
        <SwitchRow
          icon={Fingerprint}
          title={t("security.biometric")}
          description={t("security.biometricDescription")}
          value={biometric}
          onChange={toggleBiometric}
          loading={busy === "biometric"}
          disabled={busy !== null}
        />
      ) : null}
      {appLock.isOffered ? (
        <SwitchRow
          icon={LockKeyhole}
          title={t("security.appLock")}
          description={t("security.appLockDescription")}
          value={appLock.isEnabled}
          onChange={(next) => void appLock.toggle(next)}
        />
      ) : null}
    </ListGroup>
  );
}
