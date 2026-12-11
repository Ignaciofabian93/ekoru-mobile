import { NAMESPACE } from "@/components/Navigation/i18n";
// import { Text } from "@/components/Primitives/Text/Text";
import { useDrawer } from "@/context/DrawerContext";
import { colors } from "@/design/tokens";
// import useAppRouter from "@/hooks/useAppRouter";
// import { useCartCount } from "@/store/useCartStore";
// import { LinearGradient } from "expo-linear-gradient";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { Menu } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

/**
 * The header's trailing actions — cart and menu — styled as the web navbar's
 * `btn btn-secondary` pair: white, cyan-dark outline, cyan-dark icon.
 */
export default function HeaderRight() {
  const { openDrawer } = useDrawer();
  // const { navigate } = useAppRouter();
  // const count = useCartCount();
  const { t } = useTranslation(NAMESPACE);

  // const cartLabel =
  //   count === 0
  //     ? t("a11y.cart")
  //     : count === 1
  //       ? t("a11y.cartWithOneItem")
  //       : t("a11y.cartWithItems", { count });

  return (
    <View
      className="absolute -top-1 -right-2"
      // style={styles.container}
    >
      {/* <Pressable
        onPress={() => navigate("/(cart)")}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={cartLabel}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <ShoppingCart size={18} strokeWidth={1.8} color={colors.secondaryDark} />
        {count > 0 ? (
          <LinearGradient
            colors={[colors.primaryDark, colors.primary]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.badge, count > 9 && styles.badgeWide]}
          >
            <Text size="xs" weight="bold" color="white" style={styles.badgeText}>
              {count > 99 ? "99+" : String(count)}
            </Text>
          </LinearGradient>
        ) : null}
      </Pressable> */}

      <Pressable
        onPress={openDrawer}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={t("a11y.openMenu")}
        className="w-11 h-11 items-center justify-center"
      >
        <Menu size={28} strokeWidth={2.4} color={colors.secondaryDark} />
      </Pressable>
    </View>
  );
}
