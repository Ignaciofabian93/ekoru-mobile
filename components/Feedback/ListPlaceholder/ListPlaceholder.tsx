import EmptyState, { type EmptyStateProps } from "@/components/Feedback/EmptyState/EmptyState";
import LoadError from "@/components/Feedback/LoadError/LoadError";
import Loading from "@/components/Feedback/Loading/Loading";
import { isNotFound } from "@/lib/errors";

interface ListPlaceholderProps {
  loading?: boolean;
  /** What its query failed with. */
  error?: unknown;
  errorTitle?: string;
  onRetry: () => unknown;
  empty: EmptyStateProps;
}

/** Stands in for what is not there yet: it is loading, it failed or there is nothing. */
export default function ListPlaceholder({
  loading = false,
  error,
  errorTitle,
  onRetry,
  empty,
}: ListPlaceholderProps) {
  if (loading) return <Loading fill />;
  if (error && !isNotFound(error))
    return <LoadError title={errorTitle} onRetry={onRetry} fill={empty.fill} />;
  return <EmptyState {...empty} />;
}
