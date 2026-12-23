import React from "react";
import { FlatList, StyleSheet, View } from "react-native";

const GAP = 8;
const EDGE = 4;

export interface CardRailProps<T> {
  items: readonly T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactElement;
  itemWidth: number;
  loading?: boolean;
  renderSkeleton?: () => React.ReactElement;
  skeletonCount?: number;
  empty?: React.ReactNode;
  bleed?: boolean;
}

export function CardRail<T>({
  items,
  keyExtractor,
  renderItem,
  // itemWidth,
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
          renderItem={() => (
            <View
            // style={{ width: itemWidth }}
            >
              {renderSkeleton()}
            </View>
          )}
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
        renderItem={({ item, index }) => (
          <View
          // style={{ width: itemWidth }}
          >
            {renderItem(item, index)}
          </View>
        )}
        showsHorizontalScrollIndicator={false}
        snapToInterval={GAP}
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
    paddingHorizontal: 2,
  },
});

export default CardRail;
