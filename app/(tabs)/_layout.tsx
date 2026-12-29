import { Tabs } from "expo-router";
import { FileUp, House, Recycle, ShoppingCart, UserRound } from "lucide-react-native";
import { useTranslation } from "react-i18next";

import AppHeader from "@/components/Navigation/Header/AppHeader";
import { NAMESPACE } from "@/components/Navigation/i18n";
import FloatingTabs, { TabBarSlot } from "@/components/Navigation/TabBar/FloatingTabs";
import { useCartCount } from "@/store/useCartStore";

export default function TabLayout() {
  const { t } = useTranslation();
  const { t: tNav } = useTranslation(NAMESPACE);
  const cartCount = useCartCount();

  const cartLabel =
    cartCount === 0
      ? tNav("a11y.cart")
      : cartCount === 1
        ? tNav("a11y.cartWithOneItem")
        : tNav("a11y.cartWithItems", { count: cartCount });

  return (
    <Tabs
      layout={({ children }) => <FloatingTabs>{children}</FloatingTabs>}
      tabBar={(props) => <TabBarSlot {...props} />}
      screenOptions={{
        header: () => <AppHeader />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => <House strokeWidth={1.5} size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="recycle"
        options={{
          title: t("tabs.recycle"),
          tabBarIcon: ({ color, size }) => <Recycle strokeWidth={1.5} size={size} color={color} />,
        }}
      />
      {/* The middle slot: CustomTabBar draws this one as a green button. */}
      <Tabs.Screen
        name="publish"
        options={{
          title: t("tabs.publish"),
          tabBarIcon: ({ color, size }) => <FileUp strokeWidth={2} size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t("tabs.cart"),
          tabBarIcon: ({ color, size }) => <ShoppingCart strokeWidth={1.5} size={size} color={color} />,
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarAccessibilityLabel: cartLabel,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tabs.profile"),
          tabBarIcon: ({ color, size }) => <UserRound strokeWidth={1.5} size={size} color={color} />,
        }}
      />
      {/* Every file in this folder becomes a tab unless it is hidden here. */}
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}
