import { useMutation } from "@apollo/client/react";

import { TOGGLE_PRODUCT_LIKE } from "@/graphql/marketplace/mutations";
import { TOGGLE_SERVICE_LIKE } from "@/graphql/services/mutations";
import { TOGGLE_STORE_PRODUCT_LIKE } from "@/graphql/stores/mutations";
import { showError } from "@/lib/toast";

/** Which catalog a favorited item belongs to. */
export type FavoriteSource = "marketplace" | "store" | "service";

const SOURCE_CONFIG: Record<
  FavoriteSource,
  { varKey: string; typename: string; mutation: string; refetch: string }
> = {
  marketplace: {
    varKey: "productId",
    typename: "Product",
    mutation: "toggleProductLike",
    refetch: "GetMyFavorites",
  },
  store: {
    varKey: "storeProductId",
    typename: "StoreProduct",
    mutation: "toggleStoreProductLike",
    refetch: "GetMyFavoriteStoreProducts",
  },
  service: {
    varKey: "serviceId",
    typename: "Service",
    mutation: "toggleServiceLike",
    refetch: "GetMyFavoriteServices",
  },
};

/**
 * Toggles the signed-in seller's favorite mark on a marketplace product, store
 * product or service — the web app's `useToggleFavorite`. Optimistic: the heart
 * flips at once and Apollo normalizes the returned `{ id, isLiked }`, so every
 * view of the item stays in sync; the matching favorites list is refetched.
 *
 * Cards only render the like button for signed-in sellers, so there is no
 * guest path here.
 */
export function useToggleFavorite(errorMessage?: string) {
  const [toggleProduct] = useMutation(TOGGLE_PRODUCT_LIKE);
  const [toggleStoreProduct] = useMutation(TOGGLE_STORE_PRODUCT_LIKE);
  const [toggleService] = useMutation(TOGGLE_SERVICE_LIKE);

  const mutators = {
    marketplace: toggleProduct,
    store: toggleStoreProduct,
    service: toggleService,
  } as const;

  async function toggleFavorite(
    id: string | number,
    currentlyLiked: boolean,
    source: FavoriteSource = "marketplace",
  ): Promise<void> {
    const config = SOURCE_CONFIG[source];
    try {
      await mutators[source]({
        variables: { [config.varKey]: String(id) },
        optimisticResponse: {
          [config.mutation]: { __typename: config.typename, id, isLiked: !currentlyLiked },
        },
        refetchQueries: [config.refetch],
      });
    } catch {
      showError({ message: errorMessage });
    }
  }

  return { toggleFavorite };
}

export default useToggleFavorite;
