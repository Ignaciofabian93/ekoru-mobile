import { FEATURES } from "@/constants/features";
import { colors, spacing } from "@/design/tokens";
import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import AdBannerSection from "../ui/AdBannerSection";
import BusinessHighlight from "../ui/BusinessHighlight";
import HomeHero from "../ui/HomeHero";
import MarketplaceHighlight from "../ui/MarketplaceHighlight";
import NearbySection from "../ui/NearbySection";
import StoreProductsHighlight from "../ui/StoreProductsHighlight";

/**
 * The home screen — the web app's `MainScreen`, section for section: the hero
 * carousel, then each site section's promo band followed by its rails.
 */
export default function HomeScreen() {
  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
      <HomeHero />
      <View style={styles.body}>
        <NearbySection />
        <AdBannerSection domain="marketplace" variant="green" />
        <MarketplaceHighlight />
        <AdBannerSection domain="stores" variant="sky" />
        <BusinessHighlight kind="store" />
        <StoreProductsHighlight />
        <AdBannerSection domain="services" variant="charcoal" />
        <BusinessHighlight kind="provider" />
        <AdBannerSection domain="recycle" variant="emerald" />
        {FEATURES.blog.available && <AdBannerSection domain="blog" variant="teal" />}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    // web: Container gap = RHYTHM.SECTION (48px) between sections
    gap: spacing[12],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[8],
    paddingBottom: spacing[10],
  },
});
