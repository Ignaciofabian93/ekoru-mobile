import useAppRouter from "@/hooks/useAppRouter";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { forgetReviews, REVIEWS, type Reviewable } from "../config";
import { NAMESPACE } from "../i18n";

/** Rates something the reader bought; the API refuses it from anyone else. */
export default function useWriteReview(kind: Reviewable, id: string) {
  const { t } = useTranslation(NAMESPACE);
  const { back } = useAppRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [addReview] = useMutation(REVIEWS[kind].add, {
    update: (cache) => forgetReviews(cache, kind, id),
  });

  const send = async () => {
    setIsSending(true);
    const variables = { id: Number(id), rating, comment: comment.trim() || null };
    if (!(await attempt(() => addReview({ variables }), t("error")))) {
      setIsSending(false);
      return;
    }
    showSuccess({ title: t("form.sent") });
    back("/(tabs)/profile", () => setIsSending(false));
  };

  return { rating, setRating, comment, setComment, canSend: rating > 0, isSending, send };
}
