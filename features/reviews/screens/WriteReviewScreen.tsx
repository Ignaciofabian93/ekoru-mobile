import Loading from "@/components/Feedback/Loading/Loading";
import Notice from "@/components/Feedback/Notice/Notice";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { useLocalSearchParams } from "expo-router";
import { MessageSquareText, Star } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { Reviewable } from "../config";
import useReviews from "../hooks/useReviews";
import useWriteReview from "../hooks/useWriteReview";
import { NAMESPACE } from "../i18n";
import ReviewRow from "../ui/ReviewRow";
import Stars from "../ui/Stars";

export default function WriteReviewScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { kind, id, name } = useLocalSearchParams<{ kind: Reviewable; id: string; name: string }>();
  const { mine, loading, remove, isRemoving } = useReviews(kind, id, { all: true });
  const { rating, setRating, comment, setComment, canSend, isSending, send } = useWriteReview(kind, id);
  const isForm = !loading && !mine;

  return (
    <MainLayout
      footer={
        isForm ? (
          <MainButton
            text={t("form.send")}
            size="lg"
            fullWidth
            disabled={!canSend}
            loading={isSending}
            onPress={() => void send()}
          />
        ) : null
      }
    >
      <GradientHeader icon={Star} tone="coral" title={name} subtitle={t("form.title")} />
      <PageBody>
        {loading ? <Loading fill /> : null}
        {mine ? (
          <>
            <Notice icon={MessageSquareText} description={t("form.mine")} />
            <SectionCard>
              <ReviewRow review={mine} onRemove={() => void remove(mine.id)} isRemoving={isRemoving} />
            </SectionCard>
          </>
        ) : null}
        {isForm ? (
          <>
            <Stars value={rating} size={36} onChange={setRating} />
            <TextArea
              label={t("form.comment")}
              placeholder={t("form.placeholder")}
              value={comment}
              onChangeText={setComment}
              maxLength={1000}
            />
          </>
        ) : null}
      </PageBody>
    </MainLayout>
  );
}
