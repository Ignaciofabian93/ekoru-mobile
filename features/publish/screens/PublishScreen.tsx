import LocationNotice from "@/components/Feedback/LocationNotice/LocationNotice";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import type { Tone } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import useListingTypes from "@/hooks/useListingTypes";
import type { ListingType } from "@/types/general";
import { routes } from "@/utils/routes";
import {
  Camera,
  FileText,
  Layers,
  Leaf,
  Package,
  PackagePlus,
  Store,
  Tag,
  Wrench,
  type LucideIcon,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { MAX_PHOTOS } from "../constants/form";
import { NAMESPACE } from "../i18n";

const STEPS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: "photos", icon: Camera, tone: "sky" },
  { key: "details", icon: FileText, tone: "violet" },
  { key: "pricing", icon: Tag, tone: "amber" },
  { key: "tags", icon: Leaf, tone: "sage" },
];

const BUSINESS_KINDS: { type: ListingType; icon: LucideIcon; tone: Tone }[] = [
  { type: "STORE_PRODUCT", icon: Package, tone: "sky" },
  { type: "SERVICE", icon: Wrench, tone: "violet" },
];

/** People list second-hand products; businesses, what their store or their services offer. */
export default function PublishScreen() {
  const types = useListingTypes();
  return (
    <MainLayout>{types.includes("PRODUCT") ? <PersonIntro /> : <BusinessIntro types={types} />}</MainLayout>
  );
}

function PersonIntro() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <>
      <GradientHeader icon={PackagePlus} title={t("intro.title")} subtitle={t("intro.body")} />
      <PageBody>
        <LocationNotice />
        <SectionCard title={t("intro.howItWorks")} className="gap-1">
          {STEPS.map(({ key, icon, tone }) => (
            <ListRow
              key={key}
              icon={icon}
              tone={tone}
              title={t(`intro.steps.${key}.title`)}
              description={t(`intro.steps.${key}.body`, { max: MAX_PHOTOS })}
              className="px-0 py-2"
            />
          ))}
        </SectionCard>
        <MainButton
          text={t("intro.cta")}
          leftIcon={PackagePlus}
          size="lg"
          fullWidth
          onPress={() => navigate(routes.publish("PRODUCT"))}
        />
        <Text size="sm" color="secondary" align="center">
          {t("intro.note")}
        </Text>
      </PageBody>
    </>
  );
}

function BusinessIntro({ types }: { types: ListingType[] }) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <>
      <GradientHeader icon={Store} title={t("business.title")} subtitle={t("business.body")} />
      <PageBody>
        <LocationNotice />
        <ListGroup title={t("business.pick")}>
          {BUSINESS_KINDS.filter(({ type }) => types.includes(type)).map(({ type, icon, tone }) => (
            <ListRow
              key={type}
              icon={icon}
              tone={tone}
              title={t(`business.${type}.title`)}
              description={t(`business.${type}.body`)}
              onPress={() => navigate(routes.publish(type))}
            />
          ))}
        </ListGroup>
        <ListGroup>
          <ListRow
            icon={Layers}
            title={t("business.mine.title")}
            description={t("business.mine.body")}
            onPress={() => navigate("/(profile)/listings")}
          />
        </ListGroup>
      </PageBody>
    </>
  );
}
