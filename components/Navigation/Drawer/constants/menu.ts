import { isFeatureEnabled } from "@/constants/features";
import type { CatalogKind } from "@/hooks/useCatalog";
import type { Href } from "expo-router";
import {
  Bell,
  BookOpen,
  Handshake,
  Leaf,
  MessageCircle,
  MessageSquare,
  Package,
  Receipt,
  ScanBarcode,
  Settings,
  Store,
  User,
  type LucideIcon,
} from "lucide-react-native";

interface MenuItem<Key extends string = string> {
  key: Key;
  icon: LucideIcon;
  href: Href;
}

export type AccountKey =
  | "profile"
  | "notifications"
  | "deals"
  | "messages"
  | "settings"
  | "orders"
  | "sales"
  | "environmentalImpact";

export const ACCOUNT_ITEMS: MenuItem<AccountKey>[] = [
  { key: "profile", icon: User, href: "/(profile)" },
  { key: "notifications", icon: Bell, href: "/(tabs)/notifications" },
  { key: "deals", icon: Handshake, href: "/(deals)" },
  { key: "messages", icon: MessageCircle, href: "/(profile)/messages" },
  { key: "settings", icon: Settings, href: "/(profile)/settings" },
  { key: "orders", icon: Package, href: "/(profile)/order-history" },
  { key: "sales", icon: Receipt, href: "/(profile)/sales" },
  { key: "environmentalImpact", icon: Leaf, href: "/(profile)/environmental-impact" },
];

export interface CatalogSection extends MenuItem<CatalogKind> {
  available: boolean;
  /** The page of its businesses. */
  partners?: Href;
}

/** Sections that open to show their categories. */
export const CATALOG_SECTIONS: CatalogSection[] = [
  { key: "marketplace", icon: Package, href: "/(marketplace)", available: true },
  {
    key: "stores",
    icon: Store,
    href: "/(stores)",
    available: true,
    partners: "/(stores)/store-partners",
  },
  {
    key: "services",
    icon: ScanBarcode,
    href: "/(services)",
    available: true,
    partners: "/(services)/service-partners",
  },
  {
    key: "community",
    icon: MessageSquare,
    href: "/(community)",
    available: isFeatureEnabled("community"),
  },
  { key: "blog", icon: BookOpen, href: "/(blog)", available: isFeatureEnabled("blog") },
];
