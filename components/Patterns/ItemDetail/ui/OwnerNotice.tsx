import Notice from "@/components/Feedback/Notice/Notice";
import useAppRouter from "@/hooks/useAppRouter";
import useIsOwner from "@/hooks/useIsOwner";
import type { ListingType } from "@/types/general";
import { isPaused } from "@/utils/listing";
import { routes } from "@/utils/routes";
import { EyeOff, PackageCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";

interface OwnerNoticeProps {
  type: ListingType;
  listing: { id: number | string; sellerId: string; isActive?: boolean; soldAt?: string | null };
}

/** Tells its owner that the listing is theirs and whether it is on show. */
export default function OwnerNotice({ type, listing }: OwnerNoticeProps) {
  const { t } = useTranslation();
  const { navigate } = useAppRouter();
  const isOwn = useIsOwner(listing.sellerId);
  const paused = isPaused(listing);

  if (!isOwn) return null;
  return (
    <Notice
      icon={paused ? EyeOff : PackageCheck}
      tone={paused ? "gray" : undefined}
      description={t(paused ? "listing.ownPaused" : "listing.own")}
      action={
        listing.soldAt
          ? undefined
          : { label: t("listing.edit"), onPress: () => navigate(routes.editListing(type, listing.id)) }
      }
    />
  );
}
