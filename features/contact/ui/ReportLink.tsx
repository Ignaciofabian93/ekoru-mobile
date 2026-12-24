import MainButton from "@/components/Primitives/Button/MainButton";
import useAppRouter from "@/hooks/useAppRouter";
import useRequireAuth from "@/hooks/useRequireAuth";
import { Flag } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { ReportTarget } from "../hooks/useReport";
import { NAMESPACE } from "../i18n";

interface ReportLinkProps {
  type: ReportTarget;
  id: number | string;
  /** Shown on the report screen. */
  name: string;
}

/** Closes the page of a listing or a seller that isn't the viewer's own. */
export default function ReportLink({ type, id, name }: ReportLinkProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const { requireAuth } = useRequireAuth();

  const open = () => {
    if (!requireAuth()) return;
    navigate({ pathname: "/(contact)/report", params: { type, id: String(id), name } });
  };

  return (
    <MainButton
      text={t(type === "SELLER" ? "report.linkSeller" : "report.link")}
      leftIcon={Flag}
      variant="ghost"
      size="sm"
      fullWidth
      onPress={open}
    />
  );
}
