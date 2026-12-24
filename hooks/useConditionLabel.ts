import { useTranslation } from "react-i18next";

import type { ProductCondition } from "@/types/enums";

/** Names a product condition in the reader's language. */
export default function useConditionLabel() {
  const { t } = useTranslation();
  return (condition: ProductCondition) => t(`condition.${condition}`);
}
