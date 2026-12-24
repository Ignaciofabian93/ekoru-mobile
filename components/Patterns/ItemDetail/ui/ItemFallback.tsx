import type { EmptyStateProps } from "@/components/Feedback/EmptyState/EmptyState";
import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout } from "@/components/Layout";
import { SearchX } from "lucide-react-native";

interface ItemFallbackProps extends EmptyStateProps {
  /** The one that asks for the item. */
  query: { loading: boolean; error?: unknown; refetch: () => unknown };
}

/** An item's screen while it loads, when it could not, or once it no longer exists. */
export default function ItemFallback({ query, ...missing }: ItemFallbackProps) {
  return (
    <MainLayout>
      <ListPlaceholder
        loading={query.loading}
        error={query.error}
        onRetry={query.refetch}
        empty={{ fill: true, icon: SearchX, ...missing }}
      />
    </MainLayout>
  );
}
