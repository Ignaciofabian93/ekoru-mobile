import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors } from "@/design/tokens";
import type { EnvironmentalImpact } from "@/features/marketplace/types";
import { resolveImageUrl } from "@/features/profile/utils/resolveImage";
import type { StoreProductMaterialComposition } from "@/types/product";
import type { Seller } from "@/types/user";
import { displaySellerName } from "@/utils/displaySellerName";
import { formatInitials, materialLabel, materialPercentage } from "@/utils/impact";
import { ArrowRight, Droplets, Leaf, MapPin, type LucideIcon } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { FlipButton } from "./CardButtons";
import type { CardType } from "./FrontSide";
import { NAMESPACE } from "./i18n";
import { cardStyles } from "./styles";

export interface BackSideProps {
  cardType: CardType;
  name: string;
  impact?: EnvironmentalImpact | null;
  materials?: StoreProductMaterialComposition[] | null;
  description?: string | null;
  seller?: Seller | null;
  onFlip: () => void;
  /** Opens the full impact breakdown; the link hides without it. */
  onShowImpact?: () => void;
}

interface Row {
  key: string;
  label: string;
  percentage: number;
}

function Eyebrow({ children }: { children: string }) {
  return (
    <Text size="xs" weight="bold" color="secondary" numberOfLines={1} style={cardStyles.eyebrow}>
      {children}
    </Text>
  );
}

function MaterialList({ rows }: { rows: Row[] }) {
  return (
    <View style={styles.materialList}>
      {rows.map((row) => (
        <View key={row.key} style={styles.material}>
          <Text size="xs" color="secondary" numberOfLines={1} style={styles.shrink}>
            {row.label}
          </Text>
          <View style={styles.leader} />
          <Text size="xs" weight="bold">{`${row.percentage}%`}</Text>
        </View>
      ))}
    </View>
  );
}

function SavingRow({
  icon: Icon,
  tone,
  label,
  value,
  unit,
}: {
  icon: LucideIcon;
  tone: string;
  label: string;
  value: number;
  unit: string;
}) {
  return (
    <View style={styles.saving}>
      <View style={styles.savingLabel}>
        <Icon size={12} strokeWidth={2} color={tone} />
        <Text size="xs" color="secondary" numberOfLines={1}>
          {label}
        </Text>
      </View>
      <View style={styles.savingValue}>
        <Text size="base" weight="bold" style={{ color: tone }}>
          {String(value)}
        </Text>
        <Text size="xs" weight="bold" style={{ color: tone }}>
          {unit}
        </Text>
      </View>
    </View>
  );
}

function Impact({ impact, onShowImpact }: { impact?: EnvironmentalImpact | null; onShowImpact?: () => void }) {
  const { t } = useTranslation(NAMESPACE);
  const breakdown = impact?.materialBreakdown ?? [];
  const rows = breakdown
    .map((m) => ({
      key: m.materialType,
      label: materialLabel(m),
      percentage: Math.round(materialPercentage(m, breakdown)),
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 2);

  return (
    <View style={styles.section}>
      <Eyebrow>{t("impact.saved")}</Eyebrow>
      <View style={styles.savings}>
        <SavingRow
          icon={Leaf}
          tone={colors.primary}
          label={t("impact.co2")}
          value={impact?.totalCo2SavingsKG ?? 0}
          unit={t("impact.co2Unit")}
        />
        <SavingRow
          icon={Droplets}
          tone={colors.secondaryDark}
          label={t("impact.water")}
          value={impact?.totalWaterSavingsLT ?? 0}
          unit={t("impact.waterUnit")}
        />
      </View>

      {rows.length > 0 ? (
        <View style={styles.materials}>
          <Eyebrow>{t("impact.composition")}</Eyebrow>
          <MaterialList rows={rows} />
        </View>
      ) : null}

      {impact && onShowImpact ? (
        <Pressable onPress={onShowImpact} hitSlop={6} accessibilityRole="button" style={styles.impactLink}>
          <Text size="sm" weight="bold" color="primary">
            {t("impact.viewImpact")}
          </Text>
          <ArrowRight size={14} strokeWidth={2.5} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

function Materials({ materials }: { materials?: StoreProductMaterialComposition[] | null }) {
  const { t } = useTranslation(NAMESPACE);
  const rows = [...(materials ?? [])]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5)
    .map((m) => ({ key: m.materialType, label: m.label, percentage: Math.round(m.percentage) }));

  return (
    <View style={styles.section}>
      <Eyebrow>{t("impact.composition")}</Eyebrow>
      {rows.length === 0 ? (
        <Text size="xs" color="secondary" align="center" style={styles.empty}>
          {t("impact.noMaterials")}
        </Text>
      ) : (
        <MaterialList rows={rows} />
      )}
    </View>
  );
}

function Description({ description }: { description?: string | null }) {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View style={styles.section}>
      <Text size="sm" color="secondary" numberOfLines={8}>
        {description?.trim() || t("meta.noDescription")}
      </Text>
    </View>
  );
}

function SellerByline({ seller }: { seller?: Seller | null }) {
  if (!seller) return null;
  const name = displaySellerName(seller);
  const region = seller.county?.county ?? seller.region?.region;
  const profile = seller.profile;
  const rawImage =
    profile?.__typename === "BusinessProfile"
      ? profile.logo
      : profile?.__typename === "PersonProfile"
        ? profile.profileImage
        : undefined;
  const image = resolveImageUrl(rawImage);

  return (
    <View style={styles.footer}>
      <View style={styles.seller}>
        <View style={styles.avatar}>
          {image ? (
            <Image source={{ uri: image }} style={styles.avatarImage} />
          ) : (
            <Text size="xs" weight="bold" color="secondary" style={styles.initials}>
              {formatInitials(name)}
            </Text>
          )}
        </View>
        <View style={styles.sellerText}>
          <Text size="xs" weight="semibold" numberOfLines={1}>
            {name}
          </Text>
          {region ? (
            <View style={styles.sellerRegion}>
              <MapPin size={10} strokeWidth={2} color={colors.foregroundTertiary} />
              <Text size="xs" color="secondary" numberOfLines={1} style={styles.shrink}>
                {region}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

/**
 * The face behind the photo — the web app's `BackSide`: the item's name, then
 * what buying it saves (marketplace), its material composition (store) or its
 * description (service), and who sells it.
 */
export default function BackSide({
  cardType,
  name,
  impact,
  materials,
  description,
  seller,
  onFlip,
  onShowImpact,
}: BackSideProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <View style={styles.root}>
      <View style={styles.flip}>
        <FlipButton onPress={onFlip} label={t("actions.flipBack")} />
      </View>
      <View style={styles.header}>
        <Text size="sm" weight="semibold" numberOfLines={1} style={styles.title}>
          {name}
        </Text>
      </View>

      {cardType === "marketplace" && <Impact impact={impact} onShowImpact={onShowImpact} />}
      {cardType === "store" && <Materials materials={materials} />}
      {cardType === "service" && <Description description={description} />}

      <SellerByline seller={seller} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flip: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 1,
  },
  header: {
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  title: {
    paddingTop: 4,
    paddingBottom: 14,
    paddingRight: 40,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardDivider,
  },
  section: {
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingTop: 12,
  },
  savings: {
    paddingTop: 8,
    gap: 2,
  },
  saving: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
  },
  savingLabel: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  savingValue: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  materials: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.cardDivider,
  },
  materialList: {
    paddingTop: 8,
    gap: 2,
  },
  material: {
    flexDirection: "row",
    alignItems: "center",
  },
  leader: {
    flex: 1,
    minWidth: 8,
    marginHorizontal: 6,
    borderBottomWidth: 1,
    borderStyle: "dotted",
    borderColor: colors.borderStrong,
  },
  empty: {
    marginTop: 16,
  },
  impactLink: {
    marginTop: 8,
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  footer: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  seller: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.cardDivider,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: borderRadius.full,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.backgroundTertiary,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  initials: {
    fontSize: 10,
  },
  sellerText: {
    flex: 1,
    minWidth: 0,
  },
  sellerRegion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  shrink: {
    flexShrink: 1,
  },
});
