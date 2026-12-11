import type { ComunaDetectionStatus } from "@/hooks/useComunaDetection";

/** What to announce for a detection status, from the navigation namespace. */
export function locationStatusMessage(
  status: ComunaDetectionStatus,
  t: (key: string, vars?: Record<string, string>) => string,
): string {
  switch (status) {
    case "locating":
      return t("location.status.locating");
    case "denied":
      return t("location.status.denied");
    case "unavailable":
      return t("location.status.unavailable");
    case "error":
      return t("location.status.error");
    default:
      return "";
  }
}
