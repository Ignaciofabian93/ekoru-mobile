import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import { MessageSquareText } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { Reviewable } from "../config";
import useReviews from "../hooks/useReviews";
import { NAMESPACE } from "../i18n";
import ReviewRow from "./ReviewRow";

/** The reviews of a product or a service; nothing while it has none. */
export default function ReviewsSection({ kind, id }: { kind: Reviewable; id: number | string }) {
  const { t } = useTranslation(NAMESPACE);
  const { reviews, total, mine, hasMore, showMore, remove, isRemoving } = useReviews(kind, String(id));

  if (total === 0) return null;
  return (
    <SectionCard icon={MessageSquareText} title={t("title")} description={t("count", { count: total })}>
      {reviews.map((review) => (
        <ReviewRow
          key={review.id}
          review={review}
          onRemove={review.id === mine?.id ? () => void remove(review.id) : undefined}
          isRemoving={isRemoving}
        />
      ))}
      {hasMore ? (
        <MainButton text={t("more")} variant="outline" size="sm" fullWidth onPress={showMore} />
      ) : null}
    </SectionCard>
  );
}
