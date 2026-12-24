import useConfirm from "@/hooks/useConfirm";
import useStableQuery from "@/hooks/useStableQuery";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useCurrentSellerId } from "@/store/useAuthStore";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { forgetReviews, REVIEWS, type Reviewable } from "../config";
import { NAMESPACE } from "../i18n";
import type { Review } from "../types";

const PAGE_SIZE = 5;
/** Enough to find the reader's own among them. */
const ALL = 100;

interface ReviewsResponse {
  reviews: { nodes: Review[]; pageInfo: { totalCount: number } };
}

/** What buyers said of a store product or a service, newest first. */
export default function useReviews(kind: Reviewable, id: string, { all = false } = {}) {
  const { t } = useTranslation(NAMESPACE);
  const confirm = useConfirm();
  const sellerId = useCurrentSellerId();
  const [pageSize, setPageSize] = useState(all ? ALL : PAGE_SIZE);
  const { data, loading } = useStableQuery<ReviewsResponse>(REVIEWS[kind].list, {
    variables: { id, pageSize },
    skip: !id,
  });
  const [removeReview, { loading: isRemoving }] = useMutation(REVIEWS[kind].remove, {
    update: (cache) => forgetReviews(cache, kind, id),
  });

  const reviews = data?.reviews.nodes ?? [];
  const total = data?.reviews.pageInfo.totalCount ?? 0;

  const remove = async (reviewId: string) => {
    const isSure = await confirm({
      title: t("deleteConfirm"),
      message: t("deleteHint"),
      confirmLabel: t("delete"),
      destructive: true,
    });
    if (!isSure) return;
    const isRemoved = await attempt(() => removeReview({ variables: { id: reviewId } }), t("error"));
    if (isRemoved) showSuccess({ title: t("deleted") });
  };

  return {
    reviews,
    total,
    /** The reader's own; each account writes one. */
    mine: reviews.find(({ authorId }) => authorId === sellerId) ?? null,
    loading: loading && !data,
    hasMore: reviews.length < total,
    showMore: () => setPageSize(ALL),
    remove,
    isRemoving,
  };
}
