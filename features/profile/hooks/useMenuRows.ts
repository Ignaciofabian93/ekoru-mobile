import { NAMESPACE as DEALS } from "@/features/deals/i18n";
import useListingTypes from "@/hooks/useListingTypes";
import usePendingDeals from "@/hooks/usePendingDeals";
import useUnreadConversations from "@/hooks/useUnreadConversations";
import { useHasSellerType } from "@/store/useAuthStore";
import { useIsFocused, type Href } from "expo-router";
import {
  BriefcaseBusiness,
  CalendarClock,
  FileText,
  Gem,
  Handshake,
  Heart,
  KeyRound,
  Layers,
  Leaf,
  MessageCircle,
  PackageSearch,
  Receipt,
  Settings,
  UserPen,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

interface MenuRow {
  label: string;
  icon: LucideIcon;
  route: Href;
  /** Things waiting there, e.g. unread messages. */
  count?: number;
}

/** Where the profile leads, by kind of account. */
export default function useMenuRows(): MenuRow[] {
  const { t } = useTranslation(NAMESPACE);
  const { t: tDeals } = useTranslation(DEALS);
  const { t: tCommon } = useTranslation();
  const isFocused = useIsFocused();
  const pendingDeals = usePendingDeals(isFocused);
  const unread = useUnreadConversations(isFocused);
  const isBusiness = useHasSellerType("STARTUP", "COMPANY");
  const types = useListingTypes();

  const sales: MenuRow[] = types.includes("STORE_PRODUCT")
    ? [{ label: t("sales.title"), icon: Receipt, route: "/(profile)/sales" }]
    : [];
  const provided: MenuRow[] = types.includes("SERVICE")
    ? [
        {
          label: t("bookings.servicesProvided"),
          icon: BriefcaseBusiness,
          route: "/(profile)/bookings?tab=received",
        },
        { label: t("quotes.received"), icon: FileText, route: "/(profile)/quotes?tab=received" },
      ]
    : [];
  const payouts: MenuRow[] = isBusiness
    ? [{ label: t("payouts.title"), icon: Wallet, route: "/(profile)/payments" }]
    : [];

  return [
    { label: t("account.editProfile"), icon: UserPen, route: "/(profile)/edit-profile" },
    { label: t("password.changePassword"), icon: KeyRound, route: "/(profile)/change-password" },
    { label: tCommon("chat.title"), icon: MessageCircle, route: "/(profile)/messages", count: unread },
    { label: tDeals("deals"), icon: Handshake, route: "/(deals)", count: pendingDeals },
    { label: t("listings.title"), icon: Layers, route: "/(profile)/listings" },
    { label: t("orders.title"), icon: PackageSearch, route: "/(profile)/order-history" },
    ...sales,
    ...provided,
    { label: t("bookings.title"), icon: CalendarClock, route: "/(profile)/bookings" },
    { label: t("quotes.title"), icon: FileText, route: "/(profile)/quotes" },
    ...payouts,
    { label: t("favorites.title"), icon: Heart, route: "/(profile)/favorites" },
    { label: t("impact.title"), icon: Leaf, route: "/(profile)/environmental-impact" },
    { label: t("subscription.title"), icon: Gem, route: "/(profile)/subscription" },
    { label: t("settings.title"), icon: Settings, route: "/(profile)/settings" },
  ];
}
