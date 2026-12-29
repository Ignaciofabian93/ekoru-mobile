import { LoadErrorLine } from "@/components/Feedback/LoadError/LoadError";
import { NAMESPACE as NAVIGATION } from "@/components/Navigation/i18n";
import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useCatalog, { type CatalogNode } from "@/hooks/useCatalog";
import clsx from "clsx";
import type { Href } from "expo-router";
import { ChevronDown, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import type { CatalogSection } from "../constants/menu";
import { NAMESPACE } from "../i18n";
import MenuRow from "./MenuRow";

type Navigate = (href: Href) => void;

const LEVELS = [
  { row: "bg-background-secondary pl-4.5", size: "sm", weight: "medium", color: "secondary" },
  { row: "bg-background-tertiary pl-8", size: "xs", weight: "normal", color: "secondary" },
  { row: "bg-surface-active pl-11.5", size: "xs", weight: "normal", color: "tertiary" },
] as const;

/** A section of the app that opens to list its categories, under the link to its businesses. */
export default function CatalogAccordion({
  section,
  onNavigate,
}: {
  section: CatalogSection;
  onNavigate: Navigate;
}) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tNav } = useTranslation(NAVIGATION);
  const { t: tCommon } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { categories, loading, error, refetch } = useCatalog(section.key, { skip: !isOpen });
  const label = t(section.key);
  const { partners } = section;

  return (
    <View>
      <MenuRow
        icon={section.icon}
        label={label}
        onPress={() => onNavigate(section.href)}
        disabled={!section.available}
        trailing={
          section.available ? (
            <Toggle label={label} isOpen={isOpen} onPress={() => setIsOpen(!isOpen)} />
          ) : (
            <Badge label={tCommon("common.comingSoon")} />
          )
        }
      />
      {isOpen && partners ? (
        <PartnersRow label={t(`partners.${section.key}`)} onPress={() => onNavigate(partners)} />
      ) : null}
      {isOpen && categories.length === 0 ? (
        <View className="bg-background-secondary py-3 pl-2.5">
          {error ? (
            <LoadErrorLine onRetry={refetch} />
          ) : (
            <Text size="sm" color="secondary" className="mx-2">
              {tNav(loading ? "megaMenu.loading" : "megaMenu.empty")}
            </Text>
          )}
        </View>
      ) : null}
      {isOpen
        ? categories.map((node) => <CatalogRow key={node.id} node={node} level={0} onNavigate={onNavigate} />)
        : null}
    </View>
  );
}

/** In green, so it isn't taken for one more category. */
const PartnersRow = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="link"
    className="flex flex-row items-center border-b border-border-strong bg-background-secondary py-3 pr-5 pl-4.5 active:opacity-70"
  >
    <Text size="sm" weight="semibold" className="flex-1 text-primary-active">
      {label}
    </Text>
    <ChevronRight size={16} strokeWidth={2} color={colors.primary} />
  </Pressable>
);

function CatalogRow({ node, level, onNavigate }: { node: CatalogNode; level: number; onNavigate: Navigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const { row, ...text } = LEVELS[level];
  const children = node.children ?? [];

  return (
    <View>
      <View className={clsx("flex flex-row items-center border-b border-border-strong pr-3.5", row)}>
        <Pressable
          onPress={() => onNavigate(node.href)}
          accessibilityRole="link"
          className="flex-1 py-3 active:opacity-70"
        >
          <Text {...text}>{node.name}</Text>
        </Pressable>
        {children.length > 0 ? (
          <Toggle label={node.name} isOpen={isOpen} onPress={() => setIsOpen(!isOpen)} />
        ) : null}
      </View>
      {isOpen
        ? children.map((child) => (
            <CatalogRow key={child.id} node={child} level={level + 1} onNavigate={onNavigate} />
          ))
        : null}
    </View>
  );
}

function Toggle({ label, isOpen, onPress }: { label: string; isOpen: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: isOpen }}
      className={clsx("p-1.5", isOpen ? "rotate-180" : "rotate-0")}
    >
      <ChevronDown size={16} strokeWidth={2} color={colors.primary} />
    </Pressable>
  );
}
