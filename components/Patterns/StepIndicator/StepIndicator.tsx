import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface StepIndicatorProps {
  /** Position in the form, from 0. */
  current: number;
  total: number;
  title: string;
  subtitle?: string;
}

/** Where someone is in a form of several steps, and the name of the step. */
export default function StepIndicator({ current, total, title, subtitle }: StepIndicatorProps) {
  const { t } = useTranslation();

  return (
    <View className="flex flex-col gap-3">
      <View className="flex flex-row gap-1.5">
        {Array.from({ length: total }, (_, index) => (
          <View
            key={index}
            className={clsx(
              "h-1.5 flex-1 rounded-full",
              index <= current ? "bg-primary" : "bg-border-strong",
            )}
          />
        ))}
      </View>
      <View className="flex flex-col gap-0.5">
        <Text size="sm" color="secondary">
          {t("common.stepProgress", { current: current + 1, total })}
        </Text>
        <Title level="h1" size="h4" weight="semibold">
          {title}
        </Title>
        {subtitle ? <Text color="secondary">{subtitle}</Text> : null}
      </View>
    </View>
  );
}
