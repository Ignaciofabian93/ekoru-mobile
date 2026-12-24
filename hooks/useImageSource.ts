import { useState } from "react";

import { resolveImageUrl } from "@/utils/resolveImage";

/** A stored image path as a loadable URL; `uri` clears once it fails, so a placeholder can show. */
export default function useImageSource(path?: string | null) {
  const [failedUri, setFailedUri] = useState<string>();
  const uri = resolveImageUrl(path);
  return { uri: uri === failedUri ? undefined : uri, onError: () => setFailedUri(uri) };
}
