import IconTile from "@/components/Primitives/IconTile/IconTile";
import Switch from "@/components/Primitives/Switch/Switch";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors, type Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import { Check, ChevronRight, type LucideIcon } from "lucide-react-native";
import { Children, Fragment, type ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

interface ListRowProps {
  title: string;
  description?: string;
  /** Makes the title stand out, e.g. on something unread. */
  strong?: boolean;
  icon?: LucideIcon;
  tone?: Tone;
  /** Takes the icon's place, e.g. an avatar. */
  leading?: ReactNode;
  /** Takes the chevron's place, e.g. a switch. */
  trailing?: ReactNode;
  onPress?: () => void;
  /** For one option of a list: a check marks the picked one. */
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
}

/** A row that leads somewhere or holds a control; group them in a `ListGroup`. */
export default function ListRow({
  title,
  description,
  strong = false,
  icon,
  tone,
  leading = icon ? <IconTile icon={icon} tone={tone} size="sm" /> : null,
  trailing,
  onPress,
  selected,
  disabled = false,
  className,
  children,
}: ListRowProps) {
  const isOption = selected !== undefined;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessible={Boolean(onPress)}
      accessibilityRole={onPress ? (isOption ? "radio" : "button") : undefined}
      accessibilityState={{ disabled, checked: selected }}
      className={cn(
        "flex min-h-14 flex-row items-center gap-3 px-4 py-3",
        onPress && "active:bg-surface-active",
        disabled && "opacity-50",
        className,
      )}
    >
      {leading}
      <View className="flex flex-1 flex-col gap-0.5">
        <Text weight={strong ? "bold" : "medium"}>{title}</Text>
        {description ? (
          <Text size="sm" color="secondary" className="leading-4.5">
            {description}
          </Text>
        ) : null}
        {children}
      </View>
      {trailing}
      {selected ? <Check size={20} strokeWidth={2.5} color={colors.primary} /> : null}
      {onPress && !isOption && !trailing ? (
        <ChevronRight size={18} strokeWidth={2} color={colors.foregroundTertiary} />
      ) : null}
    </Pressable>
  );
}

interface SwitchRowProps extends Pick<
  ListRowProps,
  "title" | "description" | "icon" | "tone" | "disabled" | "className"
> {
  value: boolean;
  onChange: (value: boolean) => void;
  loading?: boolean;
}

/** A row that turns something on and off. */
export function SwitchRow({ value, onChange, loading = false, ...row }: SwitchRowProps) {
  return (
    <ListRow
      {...row}
      trailing={
        loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Switch
            value={value}
            onValueChange={onChange}
            disabled={row.disabled}
            accessibilityLabel={row.title}
          />
        )
      }
    />
  );
}

interface ListGroupProps {
  title?: string;
  /** Small print under the card. */
  hint?: string;
  children: ReactNode;
}

/** Rows in one white card, split by hairlines, under an optional title. */
export function ListGroup({ title, hint, children }: ListGroupProps) {
  const rows = Children.toArray(children);
  return (
    <View className="flex flex-col gap-2">
      {title ? (
        <Title level="h2" size="h6" weight="semibold" className="mx-1">
          {title}
        </Title>
      ) : null}
      <View className="overflow-hidden rounded-2xl border border-slate-200 bg-surface">
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View className="h-px bg-slate-200" /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {hint ? (
        <Text size="xs" color="tertiary" className="mx-1">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
