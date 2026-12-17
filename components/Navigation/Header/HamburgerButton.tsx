import { NAMESPACE } from "@/components/Navigation/i18n";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { useDrawer } from "@/context/DrawerContext";
import { colors } from "@/design/tokens";
import { Menu } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

export default function HeaderRight() {
  const { openDrawer } = useDrawer();
  const { t } = useTranslation(NAMESPACE);

  return (
    <View className="absolute -top-1 -right-2">
      <Pressable
        onPress={openDrawer}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={t("a11y.openMenu")}
        className="w-11 h-11 items-center justify-center"
      >
        <Menu size={28} strokeWidth={2.4} color={colors.foreground} />
      </Pressable>
    </View>
  );
}
