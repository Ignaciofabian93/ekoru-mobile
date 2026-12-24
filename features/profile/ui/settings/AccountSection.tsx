import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { colors } from "@/design/tokens";
import { EyeOff, RotateCcw, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ActivityIndicator } from "react-native";
import useAccountActions from "../../hooks/useAccountActions";
import { NAMESPACE } from "./i18n";

const working = <ActivityIndicator color={colors.primary} />;

/** Pausing the account, or deleting it for good. */
export default function AccountSection() {
  const { t } = useTranslation(NAMESPACE);
  const { isPaused, busy, pause, resume, remove } = useAccountActions();

  return (
    <ListGroup title={t("account.title")}>
      <ListRow
        icon={isPaused ? RotateCcw : EyeOff}
        tone={isPaused ? undefined : "amber"}
        title={t(isPaused ? "account.resume" : "account.pause")}
        description={t(isPaused ? "account.resumeDescription" : "account.pauseDescription")}
        onPress={isPaused ? resume : pause}
        disabled={busy !== null}
        trailing={busy === "active" ? working : undefined}
      />
      <ListRow
        icon={Trash2}
        tone="red"
        title={t("account.delete")}
        description={t("account.deleteDescription")}
        onPress={remove}
        disabled={busy !== null}
        trailing={busy === "delete" ? working : undefined}
      />
    </ListGroup>
  );
}
