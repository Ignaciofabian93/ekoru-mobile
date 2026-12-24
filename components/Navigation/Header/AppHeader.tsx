import { NAMESPACE } from "@/components/Navigation/i18n";
import NotificationBanner from "@/components/Patterns/NotificationBanner/NotificationBanner";
import IconButton from "@/components/Primitives/Button/IconButton";
import { useDrawer } from "@/context/DrawerContext";
import { colors } from "@/design/tokens";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { useSegments } from "expo-router";
import { ArrowLeft, FlaskConical, Menu } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Image, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import NotificationBell from "./NotificationBell";
import SearchBar from "./SearchBar";

const LOGO = require("@/assets/images/logo.png");

interface AppHeaderProps {
  onBack?: () => void;
  onLogoPress?: () => void;
}

export default function AppHeader({ onBack, onLogoPress }: AppHeaderProps) {
  const { t } = useTranslation(NAMESPACE);
  const { openDrawer } = useDrawer();
  const { top } = useSafeAreaInsets();
  const isAuthenticated = useIsAuthenticated();
  // The search screen brings its own field.
  const isSearching = useSegments()[0] === "(search)";

  return (
    <View className="z-1 bg-surface shadow-lg" style={{ paddingTop: top }}>
      <NotificationBanner message={t("banner.beta")} icon={FlaskConical} variant="info" />

      <View className="flex flex-col gap-1 px-4 pt-1 pb-3">
        <View className="-mx-3 flex flex-row items-center justify-between">
          {onBack ? (
            <IconButton
              icon={ArrowLeft}
              label={t("a11y.back")}
              onPress={onBack}
              size="lg"
              iconColor={colors.foreground}
            />
          ) : isAuthenticated ? (
            <NotificationBell />
          ) : (
            <View className="size-12" />
          )}
          <Pressable
            onPress={onLogoPress}
            disabled={!onLogoPress}
            accessibilityRole={onLogoPress ? "link" : "image"}
            accessibilityLabel={onLogoPress ? t("a11y.homeLink") : t("brand")}
          >
            <Image
              source={LOGO}
              className="h-8 w-38.5"
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
          </Pressable>
          <IconButton
            icon={Menu}
            label={t("a11y.openMenu")}
            onPress={openDrawer}
            size="lg"
            iconColor={colors.foreground}
          />
        </View>
        {isSearching ? null : <SearchBar />}
      </View>
    </View>
  );
}
