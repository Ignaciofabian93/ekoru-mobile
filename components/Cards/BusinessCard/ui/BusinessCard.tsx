import {
  BUSINESS_CARD_HEIGHT,
  BUSINESS_CARD_MAX_WIDTH,
  BUSINESS_CARD_WIDTH,
} from "@/components/Layout/settings";
import Avatar from "@/components/Primitives/Avatar/Avatar";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { businessTone, colors } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import { routes } from "@/utils/routes";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react-native";
import { Pressable, View } from "react-native";
import useBusinessCard, { type BusinessCardType, type UseBusinessCardArgs } from "../hooks/useBusinessCard";

type CardData = ReturnType<typeof useBusinessCard>;

const PlainCover = ({ cardType }: { cardType: BusinessCardType }) => (
  <LinearGradient
    colors={businessTone[cardType].cover}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    className="size-full overflow-hidden"
  >
    <View className="absolute -top-8 -left-6 size-28 rounded-full bg-white/10" />
    <View className="absolute -right-4 -bottom-10 size-24 rounded-full bg-white/10" />
  </LinearGradient>
);

// The cover takes what the texts leave of the card's height.
const Header = ({ cardType, cover, logo, initials, tag }: CardData & { cardType: BusinessCardType }) => (
  <>
    <View className="min-h-0 flex-1">
      <RemoteImage path={cover} className="size-full" fallback={<PlainCover cardType={cardType} />} />
      {tag ? (
        <View className="absolute top-3 right-3 max-w-3/5 rounded-full bg-white/95 px-3 py-1">
          <Text size="xs" weight="medium" numberOfLines={1}>
            {tag}
          </Text>
        </View>
      ) : null}
    </View>
    <Avatar
      image={logo}
      initials={initials}
      size="lg"
      tone={businessTone[cardType].logo}
      className="-mt-10 ml-5 rounded-full border border-surface-hover bg-white shadow-sm"
    />
  </>
);

const Body = ({ name, isVerified, verifiedLabel, description, location }: CardData) => (
  <>
    <View className="flex flex-row items-center gap-1.5">
      <Text size="xl" weight="bold" numberOfLines={1} className="shrink">
        {name}
      </Text>
      {isVerified ? (
        <BadgeCheck
          size={18}
          strokeWidth={2.25}
          color={colors.secondaryDark}
          accessibilityLabel={verifiedLabel}
        />
      ) : null}
    </View>
    <Text size="sm" color="secondary" numberOfLines={2} className="mt-1.5 min-h-9 leading-4.5">
      {description}
    </Text>
    <View className="mt-3 flex min-h-5 flex-row items-center gap-1.5">
      {location ? (
        <>
          <MapPin size={14} strokeWidth={2} color={colors.foregroundSecondary} />
          <Text size="sm" color="secondary" numberOfLines={1} className="shrink">
            {location}
          </Text>
        </>
      ) : null}
    </View>
  </>
);

const Footer = ({ countLabel, ctaLabel }: CardData) => (
  <View className="mt-3 flex flex-row items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
    <Text size="xs" color="secondary" numberOfLines={1} className="shrink">
      {countLabel}
    </Text>
    <View className="flex flex-row items-center gap-1">
      <Text size="sm" weight="bold" className="text-primary-active">
        {ctaLabel}
      </Text>
      <ArrowRight size={15} strokeWidth={2.25} color={colors.primaryActive} />
    </View>
  </View>
);

/** A store or service provider. It opens its own page. */
export default function BusinessCard(props: UseBusinessCardArgs) {
  const { navigate } = useAppRouter();
  const card = useBusinessCard(props);

  return (
    <Pressable
      onPress={() => navigate(routes.seller(props.business.id))}
      accessibilityRole="link"
      accessibilityLabel={card.name}
      className="rounded-2xl border border-slate-200/80 bg-surface shadow-sm active:opacity-92"
      style={{ width: BUSINESS_CARD_WIDTH, height: BUSINESS_CARD_HEIGHT, maxWidth: BUSINESS_CARD_MAX_WIDTH }}
    >
      <View className="flex flex-1 flex-col overflow-hidden rounded-2xl">
        <Header {...card} cardType={props.cardType} />
        <View className="px-5 pt-3 pb-4">
          <Body {...card} />
          <Footer {...card} />
        </View>
      </View>
    </Pressable>
  );
}
