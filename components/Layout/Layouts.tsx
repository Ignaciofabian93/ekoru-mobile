import { LoadErrorLine } from "@/components/Feedback/LoadError/LoadError";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors } from "@/design/tokens";
import useBottomInset from "@/hooks/useBottomInset";
import useKeyboardPadding from "@/hooks/useKeyboardPadding";
import useTabBarRoom from "@/hooks/useTabBarRoom";
import { cn } from "@/utils/cn";
import {
  Children,
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  View,
  type HostInstance,
  type ScrollViewInstance,
} from "react-native";
import { CARD_GAP, PAGE_PADDING, SCREEN_GUTTER } from "./settings";

const ScrollToTop = createContext<() => void>(() => undefined);

/** Takes the screen back to its top, e.g. for the next step of a form. */
export const useScreenToTop = () => useContext(ScrollToTop);

const Writing = createContext(false);

/** Whether a field of the screen has the keyboard. Only on Android: an iPhone makes room by itself. */
export const useIsWriting = () => useContext(Writing);

interface MainLayoutProps {
  children: ReactNode;
  /** Off when the body is a list, which scrolls by itself. */
  scroll?: boolean;
  /** Stays below the scroll, e.g. a buy button. */
  footer?: ReactNode;
  /** Pull down to load again. */
  refresh?: { refreshing: boolean; onRefresh: () => void };
  /** E.g. another background. */
  className?: string;
}

/** The root of a screen. */
export function MainLayout({ children, scroll = true, footer, refresh, className }: MainLayoutProps) {
  const bottom = useBottomInset();
  const tabBarRoom = useTabBarRoom();
  const keyboardPadding = useKeyboardPadding();
  // The search of the header, out of this view, opens the keyboard over the screen without moving it.
  const [field, setField] = useState<HostInstance>();
  // A field that went away with the focus never tells that it lost it.
  const keyboardRoom = field?.isConnected ? keyboardPadding : 0;
  const scroller = useRef<ScrollViewInstance>(null);
  const scrollToTop = useCallback(() => scroller.current?.scrollTo({ y: 0, animated: false }), []);

  return (
    // Android draws behind the keyboard: the screen shrinks here, and its scroll goes to the field.
    <KeyboardAvoidingView
      onFocus={({ target }) => setField(target as HostInstance)}
      onBlur={() => setField(undefined)}
      behavior={Platform.OS === "ios" && footer ? "padding" : undefined}
      // The inset inside the footer already clears part of the keyboard.
      keyboardVerticalOffset={-bottom}
      className={cn("flex-1 bg-background", className)}
      style={{ paddingBottom: (footer ? 0 : bottom) + keyboardRoom }}
    >
      {scroll ? (
        <ScrollView
          ref={scroller}
          className="flex-1"
          contentContainerClassName="grow"
          // Inside, so what scrolls passes behind the glass of the tab bar.
          contentContainerStyle={{ paddingBottom: tabBarRoom }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={!footer}
          refreshControl={
            refresh ? (
              <RefreshControl {...refresh} colors={[colors.primary]} tintColor={colors.primary} />
            ) : undefined
          }
        >
          <ScrollToTop value={scrollToTop}>
            <Writing value={keyboardRoom > 0}>{children}</Writing>
          </ScrollToTop>
        </ScrollView>
      ) : (
        <Writing value={keyboardRoom > 0}>{children}</Writing>
      )}
      {footer ? (
        <View
          className="border-t border-border-light bg-surface px-4 pt-3"
          style={{ paddingBottom: bottom + 12 }}
        >
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/** The column of sections of a screen. */
export function VerticalScroll({ children, className }: ContainerProps) {
  return (
    <View
      className={cn("flex flex-col gap-12 pt-8 pb-10", className)}
      style={{ paddingHorizontal: SCREEN_GUTTER }}
    >
      {children}
    </View>
  );
}

/** The padded column of a form, a detail or a list of rows. */
export function PageBody({ children, className }: ContainerProps) {
  return (
    <View
      className={cn("flex grow flex-col gap-5 pt-5 pb-10", className)}
      style={{ paddingHorizontal: PAGE_PADDING }}
    >
      {children}
    </View>
  );
}

interface CollectionProps {
  children: ReactNode;
  loading?: boolean;
  /** Stands in for the items until the first ones load. */
  skeleton?: ComponentType;
}

function getItems({ children, loading, skeleton: Skeleton }: CollectionProps) {
  const items = Children.toArray(children) as ReactElement[];
  if (items.length > 0 || !loading || !Skeleton) return items;
  return Array.from({ length: 4 }, (_, i) => <Skeleton key={i} />);
}

interface HorizontalScrollProps extends CollectionProps {
  /** Width of an item, to stop on each one. */
  itemWidth?: number;
  /** What its query failed with. */
  error?: unknown;
  onRetry?: () => unknown;
  /** What it says once loaded with nothing to show. */
  empty?: string;
  /** Padding of its container, which it crosses to reach the edges of the screen. */
  gutter?: number;
}

/** What a rail of cards takes besides its items. */
export type RailProps = Pick<HorizontalScrollProps, "loading" | "error" | "onRetry" | "empty" | "gutter">;

/** A row that scrolls sideways: cards, tiles or chips. */
export function HorizontalScroll({
  itemWidth,
  error,
  onRetry,
  empty,
  gutter = SCREEN_GUTTER,
  ...collection
}: HorizontalScrollProps) {
  const items = getItems(collection);

  if (items.length === 0) {
    if (error && onRetry) return <LoadErrorLine onRetry={onRetry} />;
    return empty ? (
      <Text size="sm" color="secondary" className="mx-2">
        {empty}
      </Text>
    ) : null;
  }

  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={(item) => String(item.key)}
      renderItem={({ item }) => item}
      showsHorizontalScrollIndicator={false}
      snapToInterval={itemWidth ? itemWidth + CARD_GAP : undefined}
      decelerationRate={itemWidth ? "fast" : "normal"}
      className="grow-0"
      style={{ marginHorizontal: -gutter }}
      contentContainerClassName="pt-1 pb-2"
      contentContainerStyle={{ gap: CARD_GAP, paddingHorizontal: gutter }}
    />
  );
}

/** Cards two by two. */
export function CardGrid(collection: CollectionProps) {
  return (
    <View className="flex flex-row flex-wrap" style={{ gap: CARD_GAP }}>
      {getItems(collection)}
    </View>
  );
}

export function ScreenSection({ children, className }: ContainerProps) {
  return <View className={cn("flex flex-col gap-4", className)}>{children}</View>;
}

interface SectionHeaderProps {
  title: string;
  /** Text, with links nested in it if needed. */
  subtitle?: ReactNode;
  /** "See all" link at the far edge. */
  action?: { label: string; onPress: () => void };
  /** Any other control at the far edge, e.g. a filter button. */
  trailing?: ReactNode;
  children?: ReactNode;
}

export function SectionHeader({ title, subtitle, action, trailing, children }: SectionHeaderProps) {
  return (
    <View className="mx-2 flex flex-row items-start justify-between gap-4">
      <View className="flex flex-1 flex-col gap-1">
        <Title level="h2" size="h4" weight="semibold">
          {title}
        </Title>
        {subtitle ? <Text color="secondary">{subtitle}</Text> : null}
        {children}
      </View>
      {action ? (
        <TextLink label={action.label} onPress={action.onPress} underlined className="shrink-0 pt-1" />
      ) : null}
      {trailing}
    </View>
  );
}

export function SectionContent({ children, className }: ContainerProps) {
  return <View className={cn("my-2 flex flex-col gap-4", className)}>{children}</View>;
}
