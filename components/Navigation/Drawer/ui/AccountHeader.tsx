import Avatar from "@/components/Primitives/Avatar/Avatar";
import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import useProfileData from "@/hooks/useProfileData";
import type { Seller } from "@/types/user";
import { BadgeCheck } from "lucide-react-native";
import { View } from "react-native";

/** Who is signed in. */
export default function AccountHeader({ seller }: { seller: Seller }) {
  const { name, initials, image, typeLabel } = useProfileData(seller);

  return (
    <View className="flex flex-row items-center gap-3 border-b border-border-light bg-background-secondary px-5 py-4">
      <Avatar image={image} initials={initials} size="md" />
      <View className="flex flex-1 flex-col gap-0.5">
        <Text weight="bold" numberOfLines={1}>
          {name}
        </Text>
        <Text size="xs" color="secondary" numberOfLines={1}>
          {seller.email}
        </Text>
        {typeLabel ? <Badge icon={BadgeCheck} label={typeLabel} className="mt-1" /> : null}
      </View>
    </View>
  );
}
