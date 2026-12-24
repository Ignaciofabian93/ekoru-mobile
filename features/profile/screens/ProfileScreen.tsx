import LocationNotice from "@/components/Feedback/LocationNotice/LocationNotice";
import { MainLayout, PageBody } from "@/components/Layout";
import { ProfileIdentity } from "@/components/Patterns/ProfileHeader";
import Badge from "@/components/Primitives/Badge/Badge";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import useSignOut from "@/hooks/useSignOut";
import refreshAccount from "@/lib/refreshAccount";
import { useSeller } from "@/store/useAuthStore";
import { formatNumber } from "@/utils/formatters";
import { useFocusEffect } from "expo-router";
import { LogOut, Star } from "lucide-react-native";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import NavigationMenu from "../ui/main/NavigationMenu";
import PausedNotice from "../ui/main/PausedNotice";
import ProfileDetails from "../ui/main/ProfileDetails";
import ProfilePhotos from "../ui/main/ProfilePhotos";
import GuestProfileScreen from "./GuestProfileScreen";

export default function ProfileScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { goToTab } = useAppRouter();
  const seller = useSeller();
  const { signOut, isSigningOut } = useSignOut();
  useFocusEffect(useCallback(() => void refreshAccount(), []));

  if (!seller) return <GuestProfileScreen />;

  const leave = async () => {
    await signOut();
    goToTab();
  };

  return (
    <MainLayout>
      <ProfilePhotos />
      <ProfileIdentity
        seller={seller}
        badges={
          seller.sellerLevel ? <Badge label={seller.sellerLevel.levelName} tone="amber" icon={Star} /> : null
        }
      >
        <Text size="sm" color="secondary">
          {seller.email}
        </Text>
        {seller.points > 0 ? (
          <Text size="sm" weight="medium" color="tertiary">
            {`${formatNumber(seller.points)} pts`}
          </Text>
        ) : null}
      </ProfileIdentity>
      <PageBody>
        <PausedNotice />
        <LocationNotice />
        <ProfileDetails />
        <NavigationMenu />
        <MainButton
          variant="error"
          text={t("settings.logOut")}
          onPress={leave}
          loading={isSigningOut}
          leftIcon={LogOut}
          fullWidth
          className="mt-5"
        />
      </PageBody>
    </MainLayout>
  );
}
