import { DEFAULT_COUNTRY, SUPPORTED_COUNTRIES } from "@/constants/settings";
import { useSeller } from "@/store/useAuthStore";
import useExploreLocationStore from "@/store/useExploreLocationStore";

/** The country whose listings to search: where they explore from, else the one of their account. */
export default function useMarket() {
  const explored = useExploreLocationStore((s) => s.location?.countryCode?.toUpperCase());
  const own = useSeller()?.country?.code;
  return [explored, own].find((code) => code && SUPPORTED_COUNTRIES.includes(code)) ?? DEFAULT_COUNTRY;
}
