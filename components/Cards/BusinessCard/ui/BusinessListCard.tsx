import Avatar from "@/components/Primitives/Avatar/Avatar";
import Skeleton from "@/components/Primitives/Skeleton/Skeleton";
import { Text } from "@/components/Primitives/Text/Text";
import { businessTone, colors } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import { routes } from "@/utils/routes";
import clsx from "clsx";
import { BadgeCheck, ChevronRight, MapPin } from "lucide-react-native";
import { Pressable, View } from "react-native";
import useBusinessCard, { type UseBusinessCardArgs } from "../hooks/useBusinessCard";

const cardClass =
  "flex w-full flex-row items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-surface p-3.5 shadow-sm";

/** A business in a list of them, as wide as the screen: who it is, what it does and where. */
export default function BusinessListCard(props: UseBusinessCardArgs) {
  const { navigate } = useAppRouter();
  const { name, initials, logo, isVerified, verifiedLabel, description, location } = useBusinessCard(props);

  return (
    <Pressable
      onPress={() => navigate(routes.seller(props.business.id))}
      accessibilityRole="link"
      className={clsx(cardClass, "active:opacity-92")}
    >
      <Avatar
        image={logo}
        initials={initials}
        size="md"
        tone={businessTone[props.cardType].logo}
        className="size-16 border border-border-strong bg-white"
      />
      <View className="flex flex-1 flex-col gap-1">
        <View className="flex flex-row items-center gap-1.5">
          <Text weight="bold" numberOfLines={2} className="shrink">
            {name}
          </Text>
          {isVerified ? (
            <BadgeCheck
              size={16}
              strokeWidth={2.25}
              color={colors.secondaryDark}
              accessibilityLabel={verifiedLabel}
            />
          ) : null}
        </View>
        {description ? (
          <Text size="sm" color="secondary" numberOfLines={2} className="leading-4.5">
            {description}
          </Text>
        ) : null}
        {location ? (
          <View className="flex flex-row items-center gap-1">
            <MapPin size={12} strokeWidth={2} color={colors.foregroundSecondary} />
            <Text size="xs" color="secondary" numberOfLines={1} className="shrink">
              {location}
            </Text>
          </View>
        ) : null}
      </View>
      <ChevronRight size={18} strokeWidth={2} color={colors.foregroundTertiary} />
    </Pressable>
  );
}

/** Its shape, shown while it loads. */
export const BusinessListCardSkeleton = () => (
  <View className={cardClass}>
    <Skeleton className="size-16 rounded-full" />
    <View className="flex flex-1 flex-col gap-2">
      <Skeleton className="w-1/2" />
      <Skeleton className="h-3.5" />
      <Skeleton className="h-3 w-1/3" />
    </View>
  </View>
);
