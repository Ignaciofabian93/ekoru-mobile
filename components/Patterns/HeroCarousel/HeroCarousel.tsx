import HeroBackdrop, { HeroIcon } from "@/components/Patterns/HeroBackdrop/HeroBackdrop";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { heroFrameClass, useHeroSize } from "@/design/hero";
import { colors, iconSize, type GradientStops } from "@/design/tokens";
import clsx from "clsx";
import { ArrowRight, type LucideIcon } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, Pressable, View, type ListViewToken } from "react-native";

const AUTO_PLAY_INTERVAL = 4500;

export interface HeroSlide {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  cta: string;
  gradient: GradientStops;
  Icon: LucideIcon;
  onPress: () => void;
}

interface SlideProps {
  slide: HeroSlide;
  size: { width: number; height: number };
}

function Slide({ slide: { gradient, Icon, label, title, subtitle, cta, onPress }, size }: SlideProps) {
  return (
    <View className="overflow-hidden" style={size}>
      <HeroBackdrop gradient={gradient} />

      <View className="flex flex-1 flex-col justify-between p-5 pb-11.5">
        <View className="flex flex-row items-center gap-2.5">
          <HeroIcon icon={Icon} />
          <Title level="h6" color="white">
            {label}
          </Title>
        </View>

        <View className="flex flex-col gap-1.5">
          <Title level="h2" color="white" className="leading-8.5">
            {title}
          </Title>
          <Text size="sm" color="white" className="leading-5 opacity-80" numberOfLines={2}>
            {subtitle}
          </Text>
          <Pressable
            onPress={onPress}
            accessibilityRole="link"
            hitSlop={8}
            className="mt-0.5 flex flex-row items-center gap-1.5 self-start rounded-2xl border border-white/35 bg-white/18 px-3.5 py-2 active:bg-white/28"
          >
            <Text size="sm" weight="semibold" color="white">
              {cta}
            </Text>
            <ArrowRight size={iconSize.xs} color={colors.white} strokeWidth={2.5} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const Dots = ({ slides, current }: { slides: HeroSlide[]; current: number }) => (
  <View className="absolute right-5 bottom-4 flex flex-row items-center gap-1.5" pointerEvents="none">
    {slides.map(({ id }, index) => (
      <View
        key={id}
        className={clsx("h-1 rounded-full bg-white", index === current ? "w-5" : "w-1.5 opacity-40")}
      />
    ))}
  </View>
);

/** Slides that advance on their own until the reader drags one. */
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const size = useHeroSize();
  const { width } = size;
  const listRef = useRef<FlatList<HeroSlide>>(null);
  const [current, setCurrent] = useState(0);
  const currentRef = useRef(0);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isDragging = useRef(false);

  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    if (slides.length < 2) return;
    autoPlayRef.current = setInterval(() => {
      if (isDragging.current) return;
      const next = (currentRef.current + 1) % slides.length;
      listRef.current?.scrollToOffset({ offset: next * width, animated: true });
    }, AUTO_PLAY_INTERVAL);
  }, [slides.length, width]);

  useEffect(() => {
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [startAutoPlay]);

  // FlatList rejects a new callback or config after the first render.
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const index = viewableItems[0]?.index;
    if (index == null) return;
    currentRef.current = index;
    setCurrent(index);
  }).current;
  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  return (
    <View className={heroFrameClass} style={size}>
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(slide) => slide.id}
        renderItem={({ item }) => <Slide slide={item} size={size} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onScrollBeginDrag={() => {
          isDragging.current = true;
        }}
        onScrollEndDrag={() => {
          isDragging.current = false;
          startAutoPlay();
        }}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      />
      <Dots slides={slides} current={current} />
    </View>
  );
}
