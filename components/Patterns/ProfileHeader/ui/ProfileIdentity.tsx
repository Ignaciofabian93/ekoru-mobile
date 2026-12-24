import Badge from "@/components/Primitives/Badge/Badge";
import { Title } from "@/components/Primitives/Title/Title";
import { colors } from "@/design/tokens";
import useProfileData from "@/hooks/useProfileData";
import type { SellerLike } from "@/types/user";
import { ShieldCheck } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";

interface ProfileIdentityProps {
  seller: SellerLike;
  /** Next to the kind of account, e.g. the level. */
  badges?: ReactNode;
  children?: ReactNode;
}

/** A seller's name and kind of account, below their cover. */
export default function ProfileIdentity({ seller, badges, children }: ProfileIdentityProps) {
  const { name, typeLabel, isVerified } = useProfileData(seller);

  return (
    <View className="mt-3 flex flex-col items-center gap-2 px-5">
      <View className="flex flex-row items-center gap-1.5">
        <Title level="h1" size="h4" weight="bold" align="center" className="shrink">
          {name}
        </Title>
        {isVerified ? <ShieldCheck size={18} strokeWidth={2} color={colors.primary} /> : null}
      </View>
      <View className="flex flex-row flex-wrap items-center justify-center gap-2">
        {typeLabel ? <Badge label={typeLabel} /> : null}
        {badges}
      </View>
      {children}
    </View>
  );
}
