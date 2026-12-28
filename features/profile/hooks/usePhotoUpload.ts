import { uploadCoverImage, uploadProfileImage } from "@/api/images";
import { COVER_ASPECT } from "@/design/hero";
import { GET_ME } from "@/graphql/auth/login";
import useImagePicker, { type ImageSource } from "@/hooks/useImagePicker";
import { attempt } from "@/lib/errors";
import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { useApolloClient } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/main/i18n";

export type PhotoKind = "profile" | "cover";

/** Changes the photo and the cover of the signed-in seller. */
export default function usePhotoUpload() {
  const { t } = useTranslation(NAMESPACE);
  const client = useApolloClient();
  const pickImages = useImagePicker();
  const updateProfileImage = useAuthStore((s) => s.updateProfileImage);
  const updateCoverImage = useAuthStore((s) => s.updateCoverImage);
  const refreshSeller = useAuthStore((s) => s.refreshSeller);
  const [uploading, setUploading] = useState<PhotoKind | null>(null);

  const save = async (kind: PhotoKind, uri: string) => {
    if (kind === "cover") await updateCoverImage((await uploadCoverImage(uri)).key);
    else await updateProfileImage((await uploadProfileImage(uri)).key);

    // A seller stored without a profile has nowhere to keep the photo: load it again
    if (useAuthStore.getState().seller?.profile) return;
    const { data } = await client.query<{ me: Seller }>({ query: GET_ME, fetchPolicy: "no-cache" });
    if (data?.me) await refreshSeller(data.me);
  };

  const changePhoto = async (kind: PhotoKind, source: ImageSource) => {
    const [uri] = await pickImages(source, {
      allowsEditing: true,
      aspect: kind === "cover" ? COVER_ASPECT : [1, 1],
    });
    if (!uri) return;
    setUploading(kind);
    await attempt(() => save(kind, uri), t("uploadError"));
    setUploading(null);
  };

  return { uploading, changePhoto };
}
