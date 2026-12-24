import Breadcrumb, { type Crumb } from "@/components/Patterns/Breadcrumb/Breadcrumb";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { heroFrameClass, useHeroSize } from "@/design/hero";
import { Image, View, type ImageSourcePropType } from "react-native";

const DEFAULT_WALLPAPER = require("@/assets/images/wallpaper-1.jpg");

interface PageHeroProps {
  title: string;
  subtitle?: string;
  wallpaper?: ImageSourcePropType;
  /** The way back up, on inner pages. */
  crumbs?: Crumb[];
}

/** The wallpaper a page opens with. */
export default function PageHero({ title, subtitle, wallpaper = DEFAULT_WALLPAPER, crumbs }: PageHeroProps) {
  const size = useHeroSize();

  return (
    <View className={heroFrameClass} style={size}>
      <Image source={wallpaper} resizeMode="cover" className="absolute inset-0 size-full" />
      <View className="absolute inset-0 bg-black/70" />
      {crumbs ? (
        <View className="px-4 pt-4">
          <Breadcrumb items={crumbs} />
        </View>
      ) : null}
      <View className="flex flex-1 flex-col items-center justify-center gap-2 px-4">
        <Title level="h1" size="h2" weight="semibold" color="white" align="center">
          {title}
        </Title>
        {subtitle ? (
          <Text size="lg" weight="semibold" color="white" align="center" className="opacity-90">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
