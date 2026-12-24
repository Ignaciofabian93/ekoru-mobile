import { MainLayout, PageBody } from "@/components/Layout";
import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import type { Tone } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import {
  ArrowLeftRight,
  Leaf,
  LogIn,
  MessageCircle,
  Star,
  Store,
  UserRoundPlus,
  type LucideIcon,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";
import { NAMESPACE } from "../i18n";

const PERKS: { name: string; icon: LucideIcon; tone: Tone }[] = [
  { name: "points", icon: Star, tone: "amber" },
  { name: "impact", icon: Leaf, tone: "sage" },
  { name: "trade", icon: ArrowLeftRight, tone: "cyan" },
  { name: "stores", icon: Store, tone: "violet" },
  { name: "chat", icon: MessageCircle, tone: "emerald" },
];

/** The profile tab before signing in: what an account is for. */
export default function GuestProfileScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <MainLayout>
      <PageBody className="gap-6 pt-8">
        <View className="flex flex-col items-center gap-2 px-4">
          <Image
            source={require("@/assets/images/favicon.png")}
            resizeMode="cover"
            className="mb-3 size-24 rounded-full border-2 border-white bg-surface"
          />
          <Title level="h1" size="h4" weight="bold" align="center">
            {t("community.joinCommunity")}
          </Title>
          <Text size="sm" color="secondary" align="center" className="leading-5">
            {t("community.subtitle")}
          </Text>
        </View>

        <ListGroup>
          {PERKS.map(({ name, icon, tone }) => (
            <ListRow
              key={name}
              icon={icon}
              tone={tone}
              title={t(`community.perk_${name}_title`)}
              description={t(`community.perk_${name}_desc`)}
            />
          ))}
        </ListGroup>

        <View className="flex flex-col gap-3">
          <MainButton
            text={t("community.createAccount")}
            onPress={() => navigate("/(auth)/register")}
            rightIcon={UserRoundPlus}
            size="lg"
            fullWidth
          />
          <MainButton
            text={t("community.signIn")}
            variant="outline"
            onPress={() => navigate("/(auth)")}
            rightIcon={LogIn}
            size="lg"
            fullWidth
          />
        </View>
      </PageBody>
    </MainLayout>
  );
}
