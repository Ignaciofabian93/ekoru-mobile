import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import { usePersonProfile } from "@/store/useAuthStore";
import { MapPin, Share2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import usePreferenceSwitch from "../../hooks/usePreferenceSwitch";
import { NAMESPACE } from "./i18n";

/** What the seller's public page shows. A business's address is always public, so it has no switch. */
export default function PrivacySection() {
  const { t } = useTranslation(NAMESPACE);
  const isPerson = usePersonProfile() !== null;
  const socials = usePreferenceSwitch("showMySocials", t("privacy.title"));
  const address = usePreferenceSwitch("showMyAddress", t("privacy.title"));

  return (
    <ListGroup title={t("privacy.title")} hint={t("privacy.hint")}>
      <SwitchRow
        icon={Share2}
        title={t("privacy.socials")}
        description={t("privacy.socialsDescription")}
        {...socials}
      />
      {isPerson ? (
        <SwitchRow
          icon={MapPin}
          title={t("privacy.address")}
          description={t("privacy.addressDescription")}
          {...address}
        />
      ) : null}
    </ListGroup>
  );
}
