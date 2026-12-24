import api from "@/api/client";
import axios, { AxiosError } from "axios";

/** The gateway alone may take 30 s with a photo. */
const UPLOAD_TIMEOUT_MS = 60_000;

interface UploadedImage {
  /** What the API stores; `resolveImageUrl` turns it into an address. */
  key: string;
  imageUrl: string;
}

async function uploadImage(endpoint: string, field: "image" | "file", uri: string): Promise<UploadedImage> {
  const formData = new FormData();
  formData.append(field, {
    uri,
    name: "upload.jpg",
    type: "image/jpeg",
  } as unknown as Blob);

  const send = () =>
    api.post<UploadedImage>(endpoint, formData, {
      // React Native needs it spelled out to write the multipart boundary
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    });

  // Android sends other requests again when an idle connection was closed, but not a photo
  const { data } = await send().catch((error: unknown) => {
    if (axios.isAxiosError(error) && error.code === AxiosError.ERR_NETWORK) return send();
    throw error;
  });

  if (!data?.key) throw new Error("The upload answered without a key");
  return data;
}

export const uploadProductImage = (uri: string) => uploadImage("/api/images/upload/product", "image", uri);

export const uploadProfileImage = (uri: string) => uploadImage("/api/profile-image", "file", uri);

export const uploadCoverImage = (uri: string) => uploadImage("/api/cover-image", "file", uri);

/** Deletes photos a listing no longer has. If it fails they only take up space. */
export async function releaseImages(keys: string[]): Promise<void> {
  if (keys.length > 0) await api.post("/api/images/release", { keys }).catch(() => undefined);
}
