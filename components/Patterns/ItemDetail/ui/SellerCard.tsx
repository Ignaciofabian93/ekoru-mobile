import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Avatar from "@/components/Primitives/Avatar/Avatar";
import Badge from "@/components/Primitives/Badge/Badge";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import useProfileData from "@/hooks/useProfileData";
import type { PublicSeller } from "@/types/user";
import { routes } from "@/utils/routes";
import { MapPin, Phone, ShieldCheck, UserRound } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface SellerCardProps {
  title: string;
  seller: PublicSeller;
  /** Below the seller: how to reach them. */
  children?: ReactNode;
}

/** Who sells a product or gives a service, and the way to their page. */
export default function SellerCard({ title, seller, children }: SellerCardProps) {
  const { t } = useTranslation();
  const { navigate } = useAppRouter();
  const { name, initials, image, typeLabel, location, isVerified } = useProfileData(seller);
  const facts = [
    { icon: MapPin, text: location },
    { icon: Phone, text: seller.phone },
  ].filter(({ text }) => text);

  return (
    <SectionCard title={title}>
      <View className="flex flex-row items-center gap-3">
        <Avatar image={image} initials={initials} size="md" />
        <View className="flex flex-1 flex-col gap-1">
          <View className="flex flex-row items-center gap-1.5">
            <Text weight="semibold" numberOfLines={1} className="shrink">
              {name}
            </Text>
            {isVerified ? <ShieldCheck size={16} strokeWidth={2} color={colors.primary} /> : null}
          </View>
          {typeLabel ? <Badge label={typeLabel} /> : null}
        </View>
      </View>
      {facts.map(({ icon: Icon, text }) => (
        <View key={text} className="flex flex-row items-center gap-2">
          <Icon size={16} strokeWidth={1.75} color={colors.foregroundSecondary} />
          <Text size="sm" color="secondary" className="flex-1">
            {text}
          </Text>
        </View>
      ))}
      <View className="flex flex-col gap-3">
        <MainButton
          text={t("seller.viewProfile")}
          leftIcon={UserRound}
          variant="outline"
          fullWidth
          onPress={() => navigate(routes.seller(seller.id))}
        />
        {children}
      </View>
    </SectionCard>
  );
}
