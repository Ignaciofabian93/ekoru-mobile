import HeroBackdrop, { HeroIcon } from "@/components/Patterns/HeroBackdrop/HeroBackdrop";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { heroFrameClass, useCoverSize } from "@/design/hero";
import { gradients } from "@/design/tokens";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

interface GradientHeaderProps {
  icon: LucideIcon;
  /** The name of the page. */
  title: string;
  /** A line about it, or what it deals with. */
  subtitle?: string;
}

/** The cover a page opens with: like a slide of the home carousel, but still and shorter. */
export default function GradientHeader({ icon, title, subtitle }: GradientHeaderProps) {
  const { width, height } = useCoverSize();

  return (
    // Not a fixed height: with large letters the text may need more.
    <View
      className={clsx(heroFrameClass, "flex flex-col justify-between gap-6 p-5")}
      style={{ width, minHeight: height }}
    >
      <HeroBackdrop gradient={gradients.jungle} />
      <HeroIcon icon={icon} />
      <View className="flex flex-col gap-1">
        <Title level="h1" size="h3" color="white">
          {title}
        </Title>
        {subtitle ? (
          <Text size="sm" color="white" className="leading-5 opacity-80">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
