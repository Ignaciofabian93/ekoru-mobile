import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import type { Href } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Fragment } from "react";
import { Pressable, View } from "react-native";

export interface Crumb {
  label: string;
  /** Where it leads; the page you are on has none. */
  href?: Href;
}

/** The way back up, in white for a `PageHero`. */
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  const { navigate } = useAppRouter();

  return (
    <View className="flex flex-row flex-wrap items-center gap-1">
      {items.map(({ label, href }, index) => (
        <Fragment key={index}>
          {index > 0 ? <ChevronRight size={12} color={colors.white} strokeWidth={2} /> : null}
          {href ? (
            <Pressable
              onPress={() => navigate(href)}
              hitSlop={8}
              accessibilityRole="link"
              className="active:opacity-70"
            >
              <Text size="sm" color="white" className="underline">
                {label}
              </Text>
            </Pressable>
          ) : (
            <Text size="sm" weight="semibold" color="white">
              {label}
            </Text>
          )}
        </Fragment>
      ))}
    </View>
  );
}
