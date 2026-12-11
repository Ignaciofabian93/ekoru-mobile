import { NAMESPACE } from "@/components/Navigation/i18n";
import SubHeader from "@/components/Navigation/SubHeader/SubHeader";
import { NotificationBanner } from "@/components/Patterns/NotificationBanner/NotificationBanner";
import SearchBar from "@/components/Patterns/SearchBar/SearchBar";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { borderRadius, colors, spacing } from "@/design/tokens";
import clsx from "clsx";
import { useSegments } from "expo-router";
import { ArrowLeft, FlaskConical } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Image, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HeaderRight from "./HamburgerButton";

interface AppHeaderProps {
  onBack?: () => void;
  onLogoPress?: () => void;
}

export default function AppHeader({ onBack, onLogoPress }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation(NAMESPACE);
  const segments = useSegments();
  // The search screen brings its own field; a second one above it would compete.
  const showSearch = segments[0] !== "(search)";

  const EKORU_LOGO = require("@/assets/images/logo.png");

  const logo = (
    <Image source={EKORU_LOGO} className="w-44 h-9" resizeMode="contain" accessibilityIgnoresInvertColors />
  );

  return (
    // The inset is padded here; StatusBarBackdrop paints it dark from the root.
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <NotificationBanner message={t("banner.beta")} icon={FlaskConical} variant="info" />

      <View className={clsx("w-full px-4", "flex items-center justify-between", "py-3 gap-3")}>
        <View className="flex-row items-center justify-center w-full relative">
          <View className="flex-row items-center gap-2">
            {onBack && (
              <Pressable
                onPress={onBack}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t("a11y.back")}
                style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
              >
                <ArrowLeft size={20} color={colors.foreground} strokeWidth={2} />
              </Pressable>
            )}
            {onLogoPress ? (
              <Pressable
                onPress={onLogoPress}
                accessibilityRole="link"
                accessibilityLabel={t("a11y.homeLink")}
              >
                {logo}
              </Pressable>
            ) : (
              logo
            )}
          </View>
          <HeaderRight />
        </View>
        {showSearch && <SearchBar />}
      </View>

      <SubHeader />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    // web: shadow-md shadow-gray-800/40
    shadowColor: colors.foreground,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 1,
  },
  nav: {
    paddingTop: spacing[3],
    paddingBottom: spacing[3],
    paddingHorizontal: spacing[4],
    gap: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  back: {
    width: 34,
    height: 34,
    borderRadius: borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -spacing[1],
  },
  backPressed: {
    backgroundColor: colors.backgroundTertiary,
  },
  logo: {
    width: 116,
    height: 28,
  },
});
