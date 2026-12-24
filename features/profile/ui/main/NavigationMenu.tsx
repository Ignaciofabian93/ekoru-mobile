import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import Badge from "@/components/Primitives/Badge/Badge";
import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import useMenuRows from "../../hooks/useMenuRows";
import { NAMESPACE } from "./i18n";

export default function NavigationMenu() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const rows = useMenuRows();

  return (
    <ListGroup title={t("account")}>
      {rows.map(({ label, icon, route, count }) => (
        <ListRow
          key={label}
          icon={icon}
          title={label}
          onPress={() => navigate(route)}
          trailing={count ? <Badge label={String(count)} tone="rose" className="self-center" /> : undefined}
        />
      ))}
    </ListGroup>
  );
}
