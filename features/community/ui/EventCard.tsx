import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Badge from "@/components/Primitives/Badge/Badge";
import MainButton from "@/components/Primitives/Button/MainButton";
import TextLink from "@/components/Primitives/Links/TextLink";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors } from "@/design/tokens";
import useIsOwner from "@/hooks/useIsOwner";
import { formatDate } from "@/utils/formatDate";
import { CalendarDays, Check, MapPin, Users, Video, type LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Linking, View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { CommunityEvent } from "../types";
import { eventPlace, isFull } from "../utils/events";

interface EventCardProps {
  event: CommunityEvent;
  /** The person already holds a place. */
  isReserved: boolean;
  busy: boolean;
  onReserve: () => void;
  onRelease: () => void;
}

const Fact = ({ icon: Icon, text }: { icon: LucideIcon; text: string }) => (
  <View className="flex flex-row items-center gap-2">
    <Icon size={16} strokeWidth={2} color={colors.foregroundSecondary} />
    <Text size="sm" color="secondary" className="shrink">
      {text}
    </Text>
  </View>
);

/** An event: when, where and how many places are left. */
export default function EventCard({ event, isReserved, busy, onReserve, onRelease }: EventCardProps) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const isOrganizer = useIsOwner(event.organizerId);
  const { coverImage, startDate, locationType, onlineUrl, capacity, remainingCapacity, registrationCount } =
    event;
  const place = eventPlace(event);

  return (
    <SectionCard className="gap-2 overflow-hidden">
      {coverImage ? <RemoteImage path={coverImage} className="-mx-4 -mt-4 mb-2 h-36" /> : null}
      <Title level="h3" size="h6" weight="semibold">
        {event.title}
      </Title>
      {startDate ? <Fact icon={CalendarDays} text={formatDate(startDate, i18n.language, "long")} /> : null}
      {place ? <Fact icon={MapPin} text={place} /> : null}
      {locationType === "IN_PERSON" ? null : onlineUrl && (isReserved || isOrganizer) ? (
        <TextLink icon={Video} label={t("events.join")} onPress={() => void Linking.openURL(onlineUrl)} />
      ) : (
        <Fact icon={Video} text={t("events.online")} />
      )}
      <Text size="sm" color="secondary" numberOfLines={4} className="leading-5">
        {event.content}
      </Text>
      {capacity ? (
        <Fact icon={Users} text={t("events.places", { left: remainingCapacity ?? 0, total: capacity })} />
      ) : registrationCount > 0 ? (
        <Fact icon={Users} text={t("events.attending", { count: registrationCount })} />
      ) : null}

      {isOrganizer ? null : isReserved ? (
        <View className="mt-1 flex flex-row flex-wrap items-center justify-between gap-2">
          <Badge icon={Check} label={t("events.youAreIn")} className="self-center" />
          <MainButton
            text={t("events.cancel")}
            size="sm"
            variant="ghost"
            disabled={busy}
            onPress={onRelease}
          />
        </View>
      ) : (
        <MainButton
          text={t(isFull(event) ? "events.full" : "events.reserve")}
          size="sm"
          fullWidth
          disabled={busy || isFull(event)}
          onPress={onReserve}
          className="mt-1"
        />
      )}
    </SectionCard>
  );
}
