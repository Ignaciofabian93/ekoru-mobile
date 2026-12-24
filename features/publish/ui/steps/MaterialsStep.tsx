import LoadError from "@/components/Feedback/LoadError/LoadError";
import Loading from "@/components/Feedback/Loading/Loading";
import IconButton from "@/components/Primitives/Button/IconButton";
import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import Select from "@/components/Primitives/Select/Select";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { Plus, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useMaterials from "../../hooks/useMaterials";
import { NAMESPACE } from "../../i18n";
import type { MaterialRow, StepProps, StoreProductValues } from "../../types";
import { toPercentage } from "../../utils/fields";
import { totalPercentage } from "../../utils/materials";

/** What the product is made of; its impact comes from here. */
export default function MaterialsStep({ values, errors, set }: StepProps<StoreProductValues>) {
  const { t } = useTranslation(NAMESPACE);
  const { materials, loading, refetch } = useMaterials();
  const rows = values.materials;
  const total = totalPercentage(rows);

  if (materials.length === 0) return loading ? <Loading /> : <LoadError onRetry={refetch} />;

  const change = (index: number, patch: Partial<MaterialRow>) =>
    set(
      "materials",
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  /** Each material goes once. */
  const optionsFor = ({ materialTypeId }: MaterialRow) =>
    materials
      .filter(({ id }) => id === materialTypeId || rows.every((row) => row.materialTypeId !== id))
      .map(({ id, label }) => ({ value: id, label }));
  const add = () =>
    set("materials", [
      ...rows,
      { materialTypeId: null, percentage: total < 100 ? String(Math.round((100 - total) * 100) / 100) : "" },
    ]);

  return (
    <>
      <Text color="secondary">{t("form.materialsHint")}</Text>
      {rows.map((row, index) => (
        <View key={index} className="flex flex-row items-center gap-2">
          <View className="flex-1">
            <Select
              placeholder={t("form.materialPlaceholder")}
              options={optionsFor(row)}
              value={row.materialTypeId ?? undefined}
              onChange={(id) => change(index, { materialTypeId: Number(id) })}
            />
          </View>
          <View className="w-18">
            <Input
              accessibilityLabel={t("form.percentage")}
              value={row.percentage}
              onChangeText={(text) => change(index, { percentage: toPercentage(text) })}
              keyboardType="decimal-pad"
            />
          </View>
          <Text color="secondary">%</Text>
          {rows.length > 1 ? (
            <IconButton
              icon={X}
              label={t("form.removeMaterial")}
              iconColor={colors.foregroundTertiary}
              onPress={() =>
                set(
                  "materials",
                  rows.filter((_, i) => i !== index),
                )
              }
              className="-mx-2"
            />
          ) : null}
        </View>
      ))}
      <View className="flex flex-row items-center justify-between gap-4">
        <MainButton
          text={t("form.addMaterial")}
          leftIcon={Plus}
          variant="outline"
          size="sm"
          disabled={rows.length >= materials.length}
          onPress={add}
        />
        <Text weight="semibold" color={total === 100 ? "primary" : "secondary"}>
          {t("form.materialTotal", { total })}
        </Text>
      </View>
      {errors.materials ? (
        <Text size="sm" color="error" accessibilityLiveRegion="polite">
          {errors.materials}
        </Text>
      ) : null}
      <Input
        label={t("form.recycledContent")}
        placeholder={t("form.recycledContentPlaceholder")}
        value={values.recycledContent}
        onChangeText={(text) => set("recycledContent", toPercentage(text))}
        keyboardType="decimal-pad"
      />
    </>
  );
}
