import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import type { ReactNode } from "react";
import { View } from "react-native";

interface ItemHeadingProps {
  title: string;
  /** Brand or category, on top of the title. */
  eyebrow?: string | null;
  price: string;
  /** Crossed out next to an offer. */
  oldPrice?: string;
  /** Around the price: "from", "per hour". */
  prefix?: string | null;
  suffix?: string | null;
  /** Below the title: stock, rating. */
  children?: ReactNode;
}

/** The name of a product or a service, and what it costs. */
export default function ItemHeading({
  title,
  eyebrow,
  price,
  oldPrice,
  prefix,
  suffix,
  children,
}: ItemHeadingProps) {
  return (
    <View className="flex flex-col gap-3">
      <View className="flex flex-col gap-1">
        {eyebrow ? (
          <Text size="sm" weight="semibold" color="secondary">
            {eyebrow}
          </Text>
        ) : null}
        <Title level="h1" size="h3" weight="bold">
          {title}
        </Title>
        {children}
      </View>
      <View className="flex flex-row flex-wrap items-baseline gap-x-2">
        {prefix ? (
          <Text size="sm" color="secondary">
            {prefix}
          </Text>
        ) : null}
        <Text size="2xl" weight="bold" color="primary">
          {price}
        </Text>
        {oldPrice ? (
          <Text color="secondary" className="line-through">
            {oldPrice}
          </Text>
        ) : null}
        {suffix ? (
          <Text size="sm" color="secondary" className="shrink">
            {suffix}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
