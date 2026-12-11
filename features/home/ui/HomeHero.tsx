import HeroCarousel, { type HeroSlide } from "@/components/Patterns/HeroCarousel/HeroCarousel";
import { FEATURES, type FeatureKey } from "@/constants/features";
import { gradients } from "@/design/tokens";
import { router, type Href } from "expo-router";
import { Book, Leaf, Map, Store, UsersRound, Wrench } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

type SlideId = "marketplace" | "stores" | "services" | "recycle" | "community" | "blog";

// Same slides, order, gradients and icons as the web app's `HomeHero`.
const SLIDE_CONFIG: {
  id: SlideId;
  route: Href;
  gradient: HeroSlide["gradient"];
  Icon: HeroSlide["Icon"];
  /** The switch the slide's section sits behind; dropped while it is off. */
  feature?: FeatureKey;
}[] = [
  { id: "marketplace", route: "/(marketplace)", gradient: gradients.forest, Icon: Leaf },
  { id: "stores", route: "/(stores)", gradient: gradients.ocean, Icon: Store },
  { id: "services", route: "/(services)", gradient: gradients.moss, Icon: Wrench },
  { id: "recycle", route: "/recycle", gradient: gradients.jungle, Icon: Map },
  { id: "community", route: "/(community)", gradient: gradients.meadow, Icon: UsersRound, feature: "community" },
  { id: "blog", route: "/(blog)", gradient: gradients.river, Icon: Book, feature: "blog" },
];

export default function HomeHero() {
  const { t } = useTranslation(NAMESPACE);

  const slides: HeroSlide[] = SLIDE_CONFIG.filter(
    (slide) => !slide.feature || FEATURES[slide.feature].available,
  ).map((slide) => ({
    id: slide.id,
    gradient: slide.gradient,
    Icon: slide.Icon,
    label: t(`hero.slides.${slide.id}.label`),
    title: t(`hero.slides.${slide.id}.title`),
    subtitle: t(`hero.slides.${slide.id}.subtitle`),
    cta: t(`hero.slides.${slide.id}.cta`),
    onPress: () => router.push(slide.route),
  }));

  return <HeroCarousel slides={slides} />;
}
