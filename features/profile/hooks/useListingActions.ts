import { DELETE_PRODUCT, TOGGLE_PRODUCT_ACTIVE } from "@/graphql/marketplace/mutations";
import { DELETE_SERVICE, TOGGLE_SERVICE_ACTIVE } from "@/graphql/services/mutations";
import { DELETE_STORE_PRODUCT, TOGGLE_STORE_PRODUCT_ACTIVE } from "@/graphql/stores/mutations";
import useConfirm from "@/hooks/useConfirm";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import type { ListingType } from "@/types/general";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/listings/i18n";
import type { MyListing } from "../utils/listings";

const MUTATIONS = {
  PRODUCT: { typename: "Product", toggle: TOGGLE_PRODUCT_ACTIVE, remove: DELETE_PRODUCT },
  STORE_PRODUCT: {
    typename: "StoreProduct",
    toggle: TOGGLE_STORE_PRODUCT_ACTIVE,
    remove: DELETE_STORE_PRODUCT,
  },
  SERVICE: { typename: "Service", toggle: TOGGLE_SERVICE_ACTIVE, remove: DELETE_SERVICE },
} satisfies Record<ListingType, unknown>;

/** Takes a listing off the catalog, puts it back or deletes it. */
export default function useListingActions(type: ListingType) {
  const { t } = useTranslation(NAMESPACE);
  const confirm = useConfirm();
  const [isBusy, setIsBusy] = useState(false);
  const { typename, ...mutations } = MUTATIONS[type];
  const [toggleListing] = useMutation(mutations.toggle);
  const [removeListing] = useMutation(mutations.remove);

  const run = async (action: () => Promise<unknown>, failed: string, done: string) => {
    setIsBusy(true);
    if (await attempt(action, failed)) showSuccess({ title: done });
    setIsBusy(false);
  };

  const toggle = ({ id, isActive }: MyListing) =>
    run(
      () => toggleListing({ variables: { id: String(id) } }),
      t("toggle.error"),
      t(isActive ? "toggle.deactivated" : "toggle.activated"),
    );

  const remove = async ({ id, name }: MyListing) => {
    const isSure = await confirm({
      title: t("delete.title"),
      message: t("delete.description", { name }),
      confirmLabel: t("delete.confirm"),
      cancelLabel: t("delete.cancel"),
      destructive: true,
    });
    if (!isSure) return;
    await run(
      () =>
        removeListing({
          variables: { id: Number(id) },
          // Every list that had it drops it
          update: (cache) => {
            cache.evict({ id: cache.identify({ __typename: typename, id }) });
            cache.gc();
          },
        }),
      t("delete.error"),
      t("delete.success"),
    );
  };

  return { isBusy, toggle, remove };
}
