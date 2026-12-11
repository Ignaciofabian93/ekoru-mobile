import React from "react";
import { FlatList, StyleSheet, View } from "react-native";

const GAP = 12;
const EDGE = 16;

export interface CardRailProps<T> {
  items: readonly T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactElement;
  /** Fixed width of every slot; cards fill it. */
  itemWidth: number;
  /** While true and nothing has arrived yet, the rail shows `renderSkeleton`. */
  loading?: boolean;
  renderSkeleton?: () => React.ReactElement;
  skeletonCount?: number;
  /** Rendered in place of the rail once loading ends with nothing to show. */
  empty?: React.ReactNode;
  /**
   * Let the rail run to the screen edges past the page's 16px gutter — cards
   * scroll off-screen instead of being clipped at the padding.
   */
  bleed?: boolean;
}

/**
 * A horizontal row of cards — the mobile counterpart of the web app's
 * `ProductScroller` / `BusinessScroller`: snaps card by card, shows
 * placeholders while the first page loads, and states when it's empty.
 */
export function CardRail<T>({
  items,
  keyExtractor,
  renderItem,
  itemWidth,
  loading = false,
  renderSkeleton,
  skeletonCount = 3,
  empty = null,
  bleed = true,
}: CardRailProps<T>) {
  const pending = loading && items.length === 0;

  if (!pending && items.length === 0) return <>{empty}</>;

  const contentStyle = [styles.content, bleed && styles.contentBleed];

  if (pending && renderSkeleton) {
    return (
      <View style={bleed && styles.bleed}>
        <FlatList
          horizontal
          data={Array.from({ length: skeletonCount }, (_, i) => i)}
          keyExtractor={(i) => `skeleton-${i}`}
          renderItem={() => <View style={{ width: itemWidth }}>{renderSkeleton()}</View>}
          showsHorizontalScrollIndicator={false}
          scrollEnabled={false}
          contentContainerStyle={contentStyle}
        />
      </View>
    );
  }

  return (
    <View style={bleed && styles.bleed}>
      <FlatList
        horizontal
        data={items as T[]}
        keyExtractor={keyExtractor}
        renderItem={({ item, index }) => <View style={{ width: itemWidth }}>{renderItem(item, index)}</View>}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + GAP}
        snapToAlignment="start"
        decelerationRate="fast"
        contentContainerStyle={contentStyle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bleed: {
    marginHorizontal: -EDGE,
  },
  content: {
    gap: GAP,
    paddingVertical: 4,
    paddingBottom: 8,
  },
  contentBleed: {
    paddingHorizontal: EDGE,
  },
});

export default CardRail;
