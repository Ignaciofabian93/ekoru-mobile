import { PageHero } from "@/components/Patterns/PageHero/PageHero";
import { NAMESPACE } from "@/features/marketplace/i18n";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";

interface HeaderProps {
  wallpaperImage: ImageSourcePropType;
  title?: string;
  subtitle?: string;
}

/** Section landing hero — renders the shared web-style `PageHero`. */
export default function Header({ wallpaperImage, title, subtitle }: HeaderProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <View style={styles.container}>
      <PageHero
        wallpaper={wallpaperImage}
        title={title ?? t("marketplace")}
        subtitle={subtitle ?? t("headerSubtitle")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
});
