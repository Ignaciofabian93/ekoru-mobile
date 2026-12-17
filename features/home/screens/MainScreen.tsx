import { MainLayout, VerticalScroll } from "@/components/Layout";
import { FEATURES } from "@/constants/features";
import React from "react";
import AdBannerSection from "../ui/AdBannerSection";
import BusinessHighlight from "../ui/BusinessHighlight";
import HomeHero from "../ui/HomeHero";
import MarketplaceHighlight from "../ui/MarketplaceHighlight";
import NearbySection from "../ui/NearbySection";
import StoreProductsHighlight from "../ui/StoreProductsHighlight";

export default function HomeScreen() {
  return (
    <MainLayout>
      <HomeHero />
      <VerticalScroll>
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
      </VerticalScroll>
    </MainLayout>
  );
}
