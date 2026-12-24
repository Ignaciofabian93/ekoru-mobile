import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import type { Tone } from "@/design/tokens";
import type { ReactNode } from "react";
import { View } from "react-native";

interface RecordCardProps {
  title: string;
  status: { label: string; tone: Tone };
  children: ReactNode;
}

/** An order, a sale, a booking, a quote or a deal: what it is and where it stands. */
export default function RecordCard({ title, status, children }: RecordCardProps) {
  return (
    <SectionCard className="gap-2">
      <View className="flex flex-row items-start justify-between gap-2">
        <Text weight="semibold" numberOfLines={2} className="flex-1">
          {title}
        </Text>
        <Badge label={status.label} tone={status.tone} />
      </View>
      {children}
    </SectionCard>
  );
}

interface RecordFieldProps {
  label: string;
  value?: string | null;
}

/** "Notes: second floor"; nothing when there is no value. */
export function RecordField({ label, value }: RecordFieldProps) {
  return value ? (
    <Text size="sm" color="secondary" className="leading-5">
      {`${label}: ${value}`}
    </Text>
  ) : null;
}

/** The buttons at the bottom of a record. */
export function RecordActions({ children }: { children: ReactNode }) {
  return <View className="mt-1.5 flex flex-row flex-wrap gap-2">{children}</View>;
}
