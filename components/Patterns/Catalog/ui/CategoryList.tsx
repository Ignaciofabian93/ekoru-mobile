import LoadError from "@/components/Feedback/LoadError/LoadError";
import { ScreenSection, SectionHeader } from "@/components/Layout";
import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import Skeleton from "@/components/Primitives/Skeleton/Skeleton";
import type { Tone } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import useCatalog, { type CatalogKind } from "@/hooks/useCatalog";
import type { LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

interface CategoryListProps {
  kind: CatalogKind;
  title: string;
  icon: LucideIcon;
  tone?: Tone;
}

const SkeletonRow = () => (
  <View className="flex min-h-14 flex-row items-center gap-3 px-4 py-3">
    <Skeleton className="size-9 rounded-md" />
    <View className="flex flex-1 flex-col gap-2">
      <Skeleton className="h-3.5 w-1/2" />
      <Skeleton className="h-3 w-1/4" />
    </View>
  </View>
);

/** The categories a section opens with, each leading to its page. */
export default function CategoryList({ kind, title, icon, tone }: CategoryListProps) {
  const { t } = useTranslation(NAMESPACE);
  const { categories, loading, error, refetch } = useCatalog(kind);
  const { navigate } = useAppRouter();
  const count = categories.length;

  if (count === 0 && !loading) {
    return error ? <LoadError onRetry={refetch} /> : null;
  }

  return (
    <ScreenSection>
      <SectionHeader title={title} subtitle={count > 0 ? t("available", { count }) : undefined} />
      <ListGroup>
        {count === 0
          ? Array.from({ length: 5 }, (_, index) => <SkeletonRow key={index} />)
          : categories.map(({ id, name, description, href, children }) => (
              <ListRow
                key={id}
                icon={icon}
                tone={tone}
                title={name}
                description={
                  description ?? (children ? t("subcategories", { count: children.length }) : undefined)
                }
                onPress={() => navigate(href)}
              />
            ))}
      </ListGroup>
    </ScreenSection>
  );
}
