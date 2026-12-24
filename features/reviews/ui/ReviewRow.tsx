import Badge from "@/components/Primitives/Badge/Badge";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { formatDate } from "@/utils/formatDate";
import { Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { Review } from "../types";
import Stars from "./Stars";

interface ReviewRowProps {
  review: Review;
  /** Only its author gets it. */
  onRemove?: () => void;
  isRemoving?: boolean;
}

export default function ReviewRow({ review, onRemove, isRemoving }: ReviewRowProps) {
  const { t, i18n } = useTranslation(NAMESPACE);

  return (
    <View className="flex flex-col gap-1.5">
      <View className="flex flex-row items-center gap-2">
        <Stars value={review.rating} />
        <Text size="xs" color="tertiary" className="flex-1">
          {formatDate(review.createdAt, i18n.language)}
        </Text>
        {review.isVerifiedPurchase ? <Badge label={t("verified")} tone="emerald" /> : null}
      </View>
      {review.comment ? (
        <Text size="sm" color="secondary" className="leading-5">
          {review.comment}
        </Text>
      ) : null}
      {onRemove ? (
        <MainButton
          text={t("delete")}
          leftIcon={Trash2}
          variant="ghost"
          size="sm"
          disabled={isRemoving}
          onPress={onRemove}
          className="self-start px-0"
        />
      ) : null}
    </View>
  );
}
