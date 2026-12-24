import Chip from "@/components/Primitives/Chip/Chip";
import { Text } from "@/components/Primitives/Text/Text";
import type { Badge } from "@/types/enums";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { LISTING_TAGS } from "../../constants/form";
import { NAMESPACE } from "../../i18n";
import type { ProductValues, StepProps } from "../../types";

export default function TagsStep({ values: { badges }, set }: StepProps<ProductValues>) {
  const { t } = useTranslation(NAMESPACE);

  const toggle = (tag: Badge) =>
    set("badges", badges.includes(tag) ? badges.filter((badge) => badge !== tag) : [...badges, tag]);

  return (
    <>
      <Text color="secondary">{t("form.tagsHint")}</Text>
      <View className="flex flex-row flex-wrap gap-2">
        {LISTING_TAGS.map(({ value, emoji }) => (
          <Chip
            key={value}
            role="checkbox"
            label={`${emoji} ${t(`tags.${value}`)}`}
            accessibilityLabel={t(`tags.${value}`)}
            selected={badges.includes(value)}
            onPress={() => toggle(value)}
          />
        ))}
      </View>
    </>
  );
}
