import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import LoadError from "@/components/Feedback/LoadError/LoadError";
import { MainLayout } from "@/components/Layout";
import { NAMESPACE as NAVIGATION_NAMESPACE } from "@/components/Navigation/i18n";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { MapPin, MapPinOff } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";
import useRecyclePoints, { RADII_KM, type RadiusKm } from "../hooks/useRecyclePoints";
import { NAMESPACE } from "../i18n";
import type { RecyclePoint } from "../types";
import PointSheet from "../ui/PointSheet";
import RecycleMap from "../ui/RecycleMap";

export default function RecycleMapScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { t: tNav } = useTranslation(NAVIGATION_NAMESPACE);
  const { status, isSlow, location, points, radius, setRadius, retry } = useRecyclePoints();
  const [selected, setSelected] = useState<RecyclePoint | null>(null);

  if (status === "denied" || status === "unavailable") {
    const isDenied = status === "denied";
    return (
      <MainLayout>
        <EmptyState
          icon={MapPinOff}
          title={t(isDenied ? "permission.title" : "error.noPosition")}
          description={isDenied ? t("permission.hint") : tNav("location.status.unavailable")}
          action={{ label: t("permission.retry"), onPress: retry }}
          fill
        />
      </MainLayout>
    );
  }

  if (status === "error") {
    return (
      <MainLayout>
        <LoadError title={t("error.title")} onRetry={retry} fill />
      </MainLayout>
    );
  }

  if (!location) {
    return (
      <MainLayout scroll={false}>
        <View className="flex flex-1 items-center justify-center">
          <LoadingPill label={t("map.locating")} />
        </View>
      </MainLayout>
    );
  }

  const km = (value: number) => t("radius.option", { km: value });

  return (
    <MainLayout scroll={false}>
      <RecycleMap
        location={location}
        radius={radius}
        points={points}
        selected={selected}
        onSelect={setSelected}
      >
        {selected ? <PointSheet point={selected} onClose={() => setSelected(null)} /> : null}
      </RecycleMap>

      <View className="pointer-events-box-none absolute inset-x-4 top-3 flex flex-col items-center gap-2">
        <SegmentedTabs
          label={t("radius.label")}
          options={RADII_KM.map((value) => ({ value: String(value), label: km(value) }))}
          value={String(radius)}
          onChange={(value) => {
            setSelected(null);
            setRadius(Number(value) as RadiusKm);
          }}
          className="self-stretch"
        />
        {status === "ready" ? (
          <Badge
            size="large"
            icon={MapPin}
            label={t("map.count", { count: points.length, radius: km(radius) })}
            className="self-center"
          />
        ) : (
          <LoadingPill label={t(isSlow ? "map.loadingSlow" : "map.loadingPoints")} />
        )}
      </View>
    </MainLayout>
  );
}

const LoadingPill = ({ label }: { label: string }) => (
  <View
    accessibilityLiveRegion="polite"
    className="flex max-w-full flex-row items-center gap-2 rounded-2xl bg-surface px-4 py-2.5 shadow-lg"
  >
    <ActivityIndicator size="small" color={colors.primary} />
    <Text size="sm" weight="medium" className="shrink">
      {label}
    </Text>
  </View>
);
