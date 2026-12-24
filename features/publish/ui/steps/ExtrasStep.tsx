import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import Input from "@/components/Primitives/Input/Input";
import Select from "@/components/Primitives/Select/Select";
import { Text } from "@/components/Primitives/Text/Text";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import type { DimensionUnit, ProductSize, WeightUnit } from "@/types/enums";
import { ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { DIMENSION_UNITS, PRODUCT_SIZES, WEIGHT_UNITS } from "../../constants/form";
import { NAMESPACE } from "../../i18n";
import type { StepProps, StoreProductValues } from "../../types";
import KeywordsField from "../fields/KeywordsField";
import NumberField from "../fields/NumberField";

/** All that a store can add or leave out. */
export default function ExtrasStep({ values, set }: StepProps<StoreProductValues>) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const measure = (field: "weight" | "length" | "width" | "height") => (
    <View className="flex-1">
      <NumberField
        label={t(`form.${field}`)}
        value={values[field]}
        onChange={(value) => set(field, value)}
        decimals
      />
    </View>
  );

  return (
    <>
      <Text color="secondary">{t("form.extrasHint")}</Text>
      <View className="flex flex-row gap-2">
        {measure("weight")}
        <View className="flex-1">
          <Select
            label={t("form.unit")}
            options={WEIGHT_UNITS.map((value) => ({ value, label: tCommon(`listing.units.${value}`) }))}
            value={values.weightUnit}
            onChange={(unit) => set("weightUnit", unit as WeightUnit)}
            searchEnabled={false}
          />
        </View>
      </View>
      <Select
        label={t("form.size")}
        hint={t("form.weightSizeHint")}
        options={[
          { value: "", label: t("form.anySize") },
          ...PRODUCT_SIZES.map((value) => ({ value, label: t(`sizes.${value}`) })),
        ]}
        value={values.size}
        onChange={(size) => set("size", size as ProductSize | "")}
        searchEnabled={false}
      />
      <View className="flex flex-row gap-2">
        {measure("length")}
        {measure("width")}
        {measure("height")}
      </View>
      <Select
        label={t("form.dimensionUnit")}
        options={DIMENSION_UNITS.map((value) => ({ value, label: tCommon(`listing.units.${value}`) }))}
        value={values.dimensionUnit}
        onChange={(unit) => set("dimensionUnit", unit as DimensionUnit)}
        searchEnabled={false}
      />
      <ListGroup>
        <SwitchRow
          icon={ShieldCheck}
          title={t("form.warranty")}
          value={values.warranty}
          onChange={(warranty) => set("warranty", warranty)}
        />
      </ListGroup>
      {values.warranty ? (
        <NumberField
          label={t("form.warrantyDuration")}
          placeholder={t("form.warrantyDurationPlaceholder")}
          value={values.warrantyDuration}
          onChange={(months) => set("warrantyDuration", months)}
        />
      ) : null}
      <TextArea
        label={t("form.features")}
        placeholder={t("form.featuresPlaceholder")}
        value={values.features}
        onChangeText={(features) => set("features", features)}
        maxLength={600}
      />
      <KeywordsField value={values.tags} onChange={(tags) => set("tags", tags)} />
      <Input
        label={t("form.sku")}
        placeholder={t("form.skuPlaceholder")}
        value={values.sku}
        onChangeText={(sku) => set("sku", sku)}
        autoCapitalize="characters"
        maxLength={60}
      />
      <Input
        label={t("form.barcode")}
        placeholder={t("form.barcodePlaceholder")}
        value={values.barcode}
        onChangeText={(barcode) => set("barcode", barcode)}
        maxLength={60}
      />
    </>
  );
}
