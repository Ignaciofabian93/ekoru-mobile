import { HorizontalScroll } from "@/components/Layout";
import BottomSheet from "@/components/Overlays/BottomSheet/BottomSheet";
import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import Chip from "@/components/Primitives/Chip/Chip";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import { includesText } from "@/utils/includesText";
import type { Href } from "expo-router";
import { LayoutGrid, Search } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

/** Past these, finding one takes too many swipes. */
const MAX_IN_LINE = 8;

export interface CategoryLinksProps {
  /** The categories inside it. */
  links?: { name: string; href: Href }[];
}

/** One line, so that the list under it stays in sight; when they are many, a sheet has them all. */
export default function CategoryLinks({ links = [] }: CategoryLinksProps) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { navigate } = useAppRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const title = t("subcategories", { count: links.length });
  const matches = links.filter(({ name }) => includesText(name, search));
  const close = () => setIsOpen(false);

  const open = () => {
    setSearch("");
    setIsOpen(true);
  };

  return (
    <>
      <HorizontalScroll>
        {links.length > MAX_IN_LINE ? <Chip icon={LayoutGrid} label={title} onPress={open} /> : null}
        {links.map(({ name, href }) => (
          <Chip key={name} label={name} role="link" onPress={() => navigate(href)} />
        ))}
      </HorizontalScroll>
      <BottomSheet
        isOpen={isOpen}
        onClose={close}
        title={title}
        header={
          <Input
            placeholder={tCommon("common.search")}
            accessibilityLabel={tCommon("common.search")}
            leftIcon={Search}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            returnKeyType="search"
          />
        }
      >
        {matches.length > 0 ? (
          <ListGroup>
            {matches.map(({ name, href }) => (
              <ListRow key={name} title={name} onPress={() => navigate(href, close)} />
            ))}
          </ListGroup>
        ) : (
          <Text size="sm" color="secondary" className="italic">
            {tCommon("common.noResults")}
          </Text>
        )}
      </BottomSheet>
    </>
  );
}
