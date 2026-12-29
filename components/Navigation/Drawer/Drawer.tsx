import IconButton from "@/components/Primitives/Button/IconButton";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { useDrawer } from "@/context/DrawerContext";
import useAppRouter from "@/hooks/useAppRouter";
import useBackHandler from "@/hooks/useBackHandler";
import useSignOut from "@/hooks/useSignOut";
import { useSeller } from "@/store/useAuthStore";
import type { Href } from "expo-router";
import { House, Mail, PackagePlus, X } from "lucide-react-native";
import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CATALOG_SECTIONS } from "./constants/menu";
import useAccountItems from "./hooks/useAccountItems";
import { NAMESPACE } from "./i18n";
import AccountHeader from "./ui/AccountHeader";
import CatalogAccordion from "./ui/CatalogAccordion";
import MenuRow from "./ui/MenuRow";

const WIDTH_RATIO = 0.82;
/** How far past the edge it waits, so its shadow doesn't show. */
const SHADOW_REACH = 32;
const TIMING = { duration: 300, easing: Easing.bezier(0.25, 0.1, 0.25, 1) };

/** The side menu; it stays mounted off screen, so it opens at once. */
export default function Drawer() {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { isOpen, closeDrawer } = useDrawer();
  const { navigate, replace, goToTab } = useAppRouter();
  const seller = useSeller();
  const accountItems = useAccountItems(isOpen);
  const { signOut, isSigningOut } = useSignOut();
  const { top, bottom } = useSafeAreaInsets();
  const width = useWindowDimensions().width * WIDTH_RATIO;
  const progress = useSharedValue(0);
  useBackHandler(isOpen, closeDrawer);

  useEffect(() => {
    progress.value = withTiming(isOpen ? 1 : 0, TIMING);
    return () => cancelAnimation(progress);
  }, [isOpen, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(progress.value, [0, 1], [width + SHADOW_REACH, 0]) }],
  }));

  const go = (href: Href) =>
    String(href).startsWith("/(tabs)") ? goToTab(href, closeDrawer) : navigate(href, closeDrawer);

  const leave = async () => {
    await signOut();
    replace("/(auth)", closeDrawer);
  };

  return (
    <>
      <Animated.View
        className="absolute inset-0 z-[100] bg-black/55"
        style={backdropStyle}
        pointerEvents={isOpen ? "auto" : "none"}
      >
        <Pressable
          className="absolute inset-0"
          onPress={closeDrawer}
          accessibilityRole="button"
          accessibilityLabel={tCommon("common.close")}
        />
      </Animated.View>

      <Animated.View
        accessibilityViewIsModal={isOpen}
        accessibilityElementsHidden={!isOpen}
        importantForAccessibility={isOpen ? "yes" : "no-hide-descendants"}
        className="absolute inset-y-0 right-0 z-[101] flex flex-col bg-surface shadow-lg"
        style={[{ width, paddingTop: top }, panelStyle]}
      >
        <View className="flex flex-row items-center justify-between border-b border-border-strong py-2 pr-3 pl-5">
          <Text size="xl" weight="bold" color="primary" className="tracking-widest">
            {t("header")}
          </Text>
          <IconButton icon={X} label={tCommon("common.close")} onPress={closeDrawer} />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 pb-4"
          showsVerticalScrollIndicator={false}
        >
          {seller ? (
            <>
              <AccountHeader seller={seller} />
              <MenuSection title={t("sections.account")}>
                {accountItems.map(({ key, icon, href, count }) => (
                  <MenuRow key={key} icon={icon} label={t(key)} count={count} onPress={() => go(href)} />
                ))}
              </MenuSection>
            </>
          ) : null}

          <MenuSection title={t("sections.explore")}>
            <MenuRow icon={House} label={t("home")} onPress={() => go("/(tabs)")} />
            {CATALOG_SECTIONS.map((section) => (
              <CatalogAccordion key={section.key} section={section} onNavigate={go} />
            ))}
            <MenuRow
              icon={PackagePlus}
              label={t("upload")}
              onPress={() => go(seller ? "/(tabs)/publish" : "/(auth)")}
            />
          </MenuSection>

          <MenuSection title={t("sections.support")}>
            <MenuRow icon={Mail} label={t("contact")} onPress={() => go("/(contact)")} />
          </MenuSection>
        </ScrollView>

        {/* Out of the scroll: always in sight at the bottom, however long the list is. */}
        <View className="border-t border-border-strong px-4 pt-3" style={{ paddingBottom: bottom + 12 }}>
          {seller ? (
            <MainButton variant="error" text={t("logOut")} onPress={leave} loading={isSigningOut} fullWidth />
          ) : (
            <MainButton text={t("logIn")} onPress={() => go("/(auth)")} fullWidth />
          )}
        </View>
      </Animated.View>
    </>
  );
}

function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="flex flex-col gap-1.5 px-4 pt-2">
      <Title level="h2" size="h6" weight="semibold" className="ml-1">
        {title}
      </Title>
      {children}
    </View>
  );
}
