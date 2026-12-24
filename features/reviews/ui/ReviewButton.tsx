import MainButton from "@/components/Primitives/Button/MainButton";
import useAppRouter from "@/hooks/useAppRouter";
import { Star } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { Reviewable } from "../config";
import { NAMESPACE } from "../i18n";

interface ReviewButtonProps {
  kind: Reviewable;
  id: number | string;
  name: string;
  /** Says which one, when there are several side by side. */
  showName?: boolean;
}

/** On a delivered order or a finished booking: only then does the API take a review. */
export default function ReviewButton({ kind, id, name, showName = false }: ReviewButtonProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <MainButton
      text={showName ? t("writeFor", { name }) : t("write")}
      leftIcon={Star}
      variant="outline"
      size="sm"
      onPress={() => navigate({ pathname: "/(profile)/review", params: { kind, id: String(id), name } })}
    />
  );
}
