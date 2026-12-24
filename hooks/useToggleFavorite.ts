import { useMutation } from "@apollo/client/react";

import { TOGGLE_PRODUCT_LIKE } from "@/graphql/marketplace/mutations";
import { TOGGLE_SERVICE_LIKE } from "@/graphql/services/mutations";
import { TOGGLE_STORE_PRODUCT_LIKE } from "@/graphql/stores/mutations";
import { showError } from "@/lib/toast";

const SOURCES = {
  marketplace: {
    document: TOGGLE_PRODUCT_LIKE,
    root: "toggleProductLike",
    idArg: "productId",
    typename: "Product",
    favoritesQuery: "GetMyFavorites",
  },
  store: {
    document: TOGGLE_STORE_PRODUCT_LIKE,
    root: "toggleStoreProductLike",
    idArg: "storeProductId",
    typename: "StoreProduct",
    favoritesQuery: "GetMyFavoriteStoreProducts",
  },
  service: {
    document: TOGGLE_SERVICE_LIKE,
    root: "toggleServiceLike",
    idArg: "serviceId",
    typename: "Service",
    favoritesQuery: "GetMyFavoriteServices",
  },
} as const;

/** Which catalog a favorited item belongs to. */
export type FavoriteSource = keyof typeof SOURCES;

/** Likes or unlikes an item for the signed-in seller; the heart flips at once, everywhere it shows. */
export default function useToggleFavorite(source: FavoriteSource, errorMessage?: string) {
  const { document, root, idArg, typename, favoritesQuery } = SOURCES[source];
  const [toggle] = useMutation(document);

  return async function toggleFavorite(id: string | number, isLiked: boolean): Promise<void> {
    try {
      await toggle({
        variables: { [idArg]: String(id) },
        optimisticResponse: { [root]: { __typename: typename, id, isLiked: !isLiked } },
        refetchQueries: [favoritesQuery],
      });
    } catch {
      showError({ message: errorMessage });
    }
  };
}
