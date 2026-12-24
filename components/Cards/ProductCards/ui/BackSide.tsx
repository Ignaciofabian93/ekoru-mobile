import Avatar from "@/components/Primitives/Avatar/Avatar";
import IconButton from "@/components/Primitives/Button/IconButton";
import Chip from "@/components/Primitives/Chip/Chip";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import type { EnvironmentalImpact } from "@/features/marketplace/types";
import type { StoreProductMaterial } from "@/features/stores/types";
import useProfileData from "@/hooks/useProfileData";
import type { PublicSeller, SellerLike } from "@/types/user";
import { cleanText, formatNumber } from "@/utils/formatters";
import { compositionRows } from "@/utils/impact";
import { Droplets, Layers, Leaf, MapPin, RotateCw, type LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import CompositionModal from "./CompositionModal";
import type { CardType } from "./FrontSide";

interface BackSideProps {
  cardType: CardType;
  name: string;
  impact?: EnvironmentalImpact | null;
  materials?: StoreProductMaterial[] | null;
  description?: string | null;
  seller?: SellerLike;
  onFlip: () => void;
}

const MAX_MATERIALS = 5;

const Eyebrow = ({ children }: { children: string }) => (
  <Text size="xs" weight="bold" color="secondary" numberOfLines={1} className="uppercase tracking-widest">
    {children}
  </Text>
);

interface SavingProps {
  icon: LucideIcon;
  iconColor: string;
  valueClass: string;
  label: string;
  value: number;
  unit: string;
}

const Saving = ({ icon: Icon, iconColor, valueClass, label, value, unit }: SavingProps) => (
  <View className="flex flex-col gap-0.5">
    <View className="flex flex-row items-center gap-1.5">
      <Icon size={12} strokeWidth={2} color={iconColor} />
      <Text size="xs" color="secondary" numberOfLines={1} className="shrink">
        {label}:
      </Text>
    </View>
    <Text size="sm" weight="bold" align="center" className={valueClass}>
      {`${formatNumber(value)} ${unit}`}
    </Text>
  </View>
);

const Impact = ({ name, impact }: Pick<BackSideProps, "name" | "impact">) => {
  const { t } = useTranslation(NAMESPACE);
  const [isCompositionOpen, setIsCompositionOpen] = useState(false);
  const composition = compositionRows(impact?.materialBreakdown);

  return (
    <>
      <Eyebrow>{t("impact.saved")}</Eyebrow>
      <View className="flex flex-col gap-1 pt-2">
        <Saving
          icon={Leaf}
          iconColor={colors.primary}
          valueClass="text-primary"
          label={t("impact.co2")}
          value={impact?.totalCo2SavingsKG ?? 0}
          unit={t("impact.co2Unit")}
        />
        <Saving
          icon={Droplets}
          iconColor={colors.secondaryDark}
          valueClass="text-secondary-dark"
          label={t("impact.water")}
          value={impact?.totalWaterSavingsLT ?? 0}
          unit={t("impact.waterUnit")}
        />
      </View>

      {composition.length > 0 ? (
        <View className="mt-auto pb-2.5">
          <Chip
            label={t("impact.viewComposition")}
            icon={Layers}
            tone="cyan"
            selected
            onPress={() => setIsCompositionOpen(true)}
          />
          <CompositionModal
            isOpen={isCompositionOpen}
            onClose={() => setIsCompositionOpen(false)}
            productName={name}
            rows={composition}
          />
        </View>
      ) : null}
    </>
  );
};

const Materials = ({ materials }: Pick<BackSideProps, "materials">) => {
  const { t } = useTranslation(NAMESPACE);
  const rows = [...(materials ?? [])].sort((a, b) => b.percentage - a.percentage).slice(0, MAX_MATERIALS);

  return (
    <>
      <Eyebrow>{t("impact.composition")}</Eyebrow>
      {rows.length === 0 ? (
        <Text size="xs" color="secondary" align="center" className="mt-4">
          {t("impact.noMaterials")}
        </Text>
      ) : (
        <View className="flex flex-col gap-0.5 pt-2">
          {rows.map(({ id, label, percentage }) => (
            <View key={id} className="flex flex-row items-center">
              <Text size="xs" color="secondary" numberOfLines={1} className="shrink">
                {label}
              </Text>
              <View className="mx-1.5 min-w-2 flex-1 border-b border-dotted border-border-strong" />
              <Text size="xs" weight="bold">
                {Math.round(percentage)}%
              </Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
};

const Description = ({ description }: Pick<BackSideProps, "description">) => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <Text size="sm" color="secondary" numberOfLines={8}>
      {cleanText(description) ?? t("meta.noDescription")}
    </Text>
  );
};

const SellerByline = ({ seller }: { seller: PublicSeller }) => {
  const { name, image, initials, place } = useProfileData(seller);

  return (
    <View className="mx-2.5 mb-2.5 flex flex-row items-center gap-2 border-t border-slate-200 pt-2">
      <Avatar image={image} initials={initials} size="xs" />
      <View className="min-w-0 flex-1">
        <Text size="xs" weight="semibold" numberOfLines={1}>
          {name}
        </Text>
        {place ? (
          <View className="flex flex-row items-center gap-1">
            <MapPin size={10} strokeWidth={2} color={colors.foregroundTertiary} />
            <Text size="xs" color="secondary" numberOfLines={1} className="shrink">
              {place}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default function BackSide({ cardType, name, seller, onFlip, ...content }: BackSideProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <View className="flex flex-1 flex-col">
      <View className="mx-2.5 flex flex-row items-center gap-2 border-b border-slate-200 py-2">
        <Text size="sm" weight="semibold" numberOfLines={1} className="flex-1">
          {name}
        </Text>
        <IconButton
          icon={RotateCw}
          label={t("actions.flipBack")}
          onPress={onFlip}
          variant="primary"
          size="sm"
        />
      </View>

      <View className="flex min-h-0 flex-1 flex-col overflow-hidden px-2.5 pt-3">
        {cardType === "marketplace" && <Impact name={name} {...content} />}
        {cardType === "store" && <Materials materials={content.materials} />}
        {cardType === "service" && <Description description={content.description} />}
      </View>

      {seller ? <SellerByline seller={seller} /> : null}
    </View>
  );
}
