import { conditionTone, infoBadgeTone } from "@/design/tokens";
import type { ProductCondition } from "@/types/enums";
import Badge, { type BadgeProps } from "./Badge";

type ProductInfoType = keyof typeof infoBadgeTone;

export function ProductConditionBadge({ condition, label }: { condition: ProductCondition; label: string }) {
  return <Badge tone={conditionTone[condition] ?? conditionTone.GOOD} label={label} />;
}

export function ProductInfoBadge({
  type,
  ...props
}: Pick<BadgeProps, "label" | "icon"> & { type: ProductInfoType }) {
  return <Badge tone={infoBadgeTone[type]} {...props} />;
}
