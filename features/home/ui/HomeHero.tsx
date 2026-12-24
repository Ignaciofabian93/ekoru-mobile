import HeroCarousel, { type HeroSlide } from "@/components/Patterns/HeroCarousel/HeroCarousel";
import { isFeatureEnabled, type FeatureKey } from "@/constants/features";
import { gradients } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import type { Href } from "expo-router";
import { Book, Leaf, Map, Store, UsersRound, Wrench } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

interface SlideConfig extends Pick<HeroSlide, "id" | "gradient" | "Icon"> {
  route: Href;
  /** The slide hides while this feature is off. */
  feature?: FeatureKey;
}

const SLIDES: SlideConfig[] = [
  { id: "marketplace", route: "/(marketplace)", gradient: gradients.forest, Icon: Leaf },
  { id: "stores", route: "/(stores)", gradient: gradients.ocean, Icon: Store },
  { id: "services", route: "/(services)", gradient: gradients.moss, Icon: Wrench },
  { id: "recycle", route: "/recycle", gradient: gradients.jungle, Icon: Map },
  {
    id: "community",
    route: "/(community)",
    gradient: gradients.meadow,
    Icon: UsersRound,
    feature: "community",
  },
  { id: "blog", route: "/(blog)", gradient: gradients.river, Icon: Book, feature: "blog" },
];

const AVAILABLE_SLIDES = SLIDES.filter(({ feature }) => !feature || isFeatureEnabled(feature));

export default function HomeHero() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  const slides = AVAILABLE_SLIDES.map(({ id, gradient, Icon, route }) => ({
    id,
    gradient,
    Icon,
    label: t(`hero.slides.${id}.label`),
    title: t(`hero.slides.${id}.title`),
    subtitle: t(`hero.slides.${id}.subtitle`),
    cta: t(`hero.slides.${id}.cta`),
    onPress: () => navigate(route),
  }));

  return <HeroCarousel slides={slides} />;
}
