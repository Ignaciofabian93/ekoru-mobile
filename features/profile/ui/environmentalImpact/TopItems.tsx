import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { Text } from "@/components/Primitives/Text/Text";
import { formatDate } from "@/utils/formatDate";
import { Repeat, ShoppingBag } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { formatSaving, type ImpactItem } from "../../utils/impact";
import { NAMESPACE } from "./i18n";

/** The items that saved the most CO₂. */
export default function TopItems({ items }: { items: ImpactItem[] }) {
  const { t, i18n } = useTranslation(NAMESPACE);

  return (
    <ListGroup title={t("topItems.title")}>
      {items.map(({ productName, role, kind, occurredAt, co2SavingsKG }, index) => (
        <ListRow
          key={index}
          icon={kind === "EXCHANGE" ? Repeat : ShoppingBag}
          title={productName || t("topItems.unknown")}
          description={[
            t(`topItems.${role}`),
            t(`topItems.${kind}`),
            formatDate(occurredAt, i18n.language, "short"),
          ].join(" · ")}
          trailing={<Text weight="bold">{formatSaving("co2", co2SavingsKG)}</Text>}
        />
      ))}
    </ListGroup>
  );
}
