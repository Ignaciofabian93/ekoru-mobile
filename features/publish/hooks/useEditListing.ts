import { releaseImages, uploadProductImage } from "@/api/images";
import useAppRouter from "@/hooks/useAppRouter";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import type { AnyListingForm, SavedListing } from "../types";
import useListingForm from "./useListingForm";

/** The changes to a listing and saving them. */
export default function useEditListing(form: AnyListingForm, listing: SavedListing) {
  const { t } = useTranslation(NAMESPACE);
  const { back } = useAppRouter();
  const { values, errors, set, validate } = useListingForm(form, form.toValues(listing));
  const [isSaving, setIsSaving] = useState(false);
  const [update] = useMutation(form.update);

  const send = async () => {
    // Only the new photos go up; the order, and so the cover, stays
    const images = await Promise.all(
      values.images.map(async (image) =>
        listing.images.includes(image) ? image : (await uploadProductImage(image)).key,
      ),
    );
    await update({
      variables: { input: { id: Number(listing.id), ...form.toInput(values, images) } },
    });
    void releaseImages(listing.images.filter((key) => !images.includes(key)));
  };

  const save = async () => {
    if (!validate(form.steps.flatMap(({ fields }) => fields))) return;
    setIsSaving(true);
    if (!(await attempt(send, t("edit.failed")))) {
      setIsSaving(false);
      return;
    }
    showSuccess({ title: t("edit.saved") });
    back("/(profile)/listings", () => setIsSaving(false));
  };

  return { values, errors, set, save, isSaving };
}
