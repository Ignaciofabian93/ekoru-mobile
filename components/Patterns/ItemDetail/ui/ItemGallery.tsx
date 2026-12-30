import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { heroFrameClass, useHeroSize } from "@/design/hero";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import Animated, {
  clamp,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";

/** How far a photo leaves, in frames: tilted, it takes more than its own width to be out of sight. */
const THROW = 1.1;
const THROW_TILT = 12;
/** The photo under the one on show is smaller and darker, until it comes up. */
const UNDER_SCALE = 0.9;
const UNDER_SHADE = 0.5;

interface InPileProps {
  index: number;
  /** The photo on show, e.g. 1.5 halfway from the second to the third. */
  position: SharedValue<number>;
}

interface PhotoProps extends InPileProps {
  path?: string | null;
  fallbackIcon?: LucideIcon;
  width: number;
}

/** The finger throws it off the pile, and the next one comes up from under it. */
function Photo({ index, position, path, fallbackIcon, width }: PhotoProps) {
  const isStill = useReducedMotion();

  const photoStyle = useAnimatedStyle(() => {
    if (isStill) return { transform: [{ translateX: (index - position.value) * width }] };
    // Both are 0 while it is on show.
    const thrown = clamp(position.value - index, 0, 1);
    const under = clamp(index - position.value, 0, 1);
    return {
      transform: [
        { translateX: -thrown * width * THROW },
        { rotate: `${-thrown * THROW_TILT}deg` },
        { scale: interpolate(under, [0, 1], [1, UNDER_SCALE]) },
      ],
    };
  });
  const shadeStyle = useAnimatedStyle(() => ({
    opacity: isStill ? 0 : clamp(index - position.value, 0, 1) * UNDER_SHADE,
  }));

  return (
    <Animated.View
      className="absolute inset-0 overflow-hidden rounded-lg bg-background-tertiary"
      style={photoStyle}
    >
      <RemoteImage path={path} fallbackIcon={fallbackIcon} fallbackIconSize={56} className="size-full" />
      <Animated.View className="absolute inset-0 bg-black" style={shadeStyle} />
    </Animated.View>
  );
}

/** Like the dots of the home carousel, but it stretches along with the finger. */
function Dot({ index, position }: InPileProps) {
  const style = useAnimatedStyle(() => {
    const away = clamp(Math.abs(position.value - index), 0, 1);
    return { width: interpolate(away, [0, 1], [20, 6]), opacity: interpolate(away, [0, 1], [1, 0.5]) };
  });

  return <Animated.View className="h-1 rounded-full bg-white" style={style} />;
}

interface PileProps extends Pick<PhotoProps, "fallbackIcon" | "width"> {
  photos: (string | null | undefined)[];
}

function Pile({ photos, fallbackIcon, width }: PileProps) {
  const { t } = useTranslation();
  const position = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(({ contentOffset }) => {
    position.value = contentOffset.x / width;
  });
  const total = photos.length;

  return (
    <>
      <View
        className="absolute inset-0"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {/* From last to first, so the first one is on top. */}
        {photos
          .map((path, index) => (
            <Photo
              key={index}
              index={index}
              position={position}
              path={path}
              fallbackIcon={fallbackIcon}
              width={width}
            />
          ))
          .reverse()}
      </View>

      {total > 1 ? (
        <>
          {/* It only takes the finger: the photos follow it from their own place. */}
          <Animated.ScrollView
            horizontal
            pagingEnabled
            bounces={false}
            overScrollMode="never"
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            className="absolute inset-0"
          >
            {photos.map((_, index) => (
              <View
                key={index}
                accessible
                accessibilityRole="image"
                accessibilityLabel={t("listing.photo", { current: index + 1, total })}
                style={{ width }}
              />
            ))}
          </Animated.ScrollView>
          <View className="pointer-events-none absolute right-4 bottom-3 flex h-5 flex-row items-center gap-1.5 rounded-full bg-black/35 px-2">
            {photos.map((_, index) => (
              <Dot key={index} index={index} position={position} />
            ))}
          </View>
        </>
      ) : null}
    </>
  );
}

interface ItemGalleryProps {
  /** Without any, an icon takes their place. */
  paths?: (string | null | undefined)[] | null;
  fallbackIcon?: LucideIcon;
  /** Badges over the photos. */
  children?: ReactNode;
}

/** The photos of a product or a service, in the frame of the covers: a pile to go through by swiping. */
export default function ItemGallery({ paths, fallbackIcon, children }: ItemGalleryProps) {
  const { width } = useHeroSize();
  const photos = paths?.length ? paths : [null];

  return (
    <View className={clsx(heroFrameClass, "aspect-[4/3]")} style={{ width }}>
      {/* With other photos, or another width, it starts again from the first one. */}
      <Pile key={[width, ...photos].join()} photos={photos} fallbackIcon={fallbackIcon} width={width} />
      {children ? (
        <View className="pointer-events-none absolute bottom-3 left-4 flex flex-row flex-wrap gap-1.5">
          {children}
        </View>
      ) : null}
    </View>
  );
}
