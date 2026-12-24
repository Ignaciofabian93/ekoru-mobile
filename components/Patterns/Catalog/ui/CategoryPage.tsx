import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, VerticalScroll } from "@/components/Layout";
import type { Crumb } from "@/components/Patterns/Breadcrumb/Breadcrumb";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import Chip from "@/components/Primitives/Chip/Chip";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import type { Href } from "expo-router";
import { LayoutGrid } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View, type ImageSourcePropType } from "react-native";
import { NAMESPACE } from "../i18n";
import Listing, { type ListingProps } from "./Listing";

interface CategoryLinks {
  title: string;
  items: { name: string; href: Href }[];
}

interface CategoryPageProps extends Omit<ListingProps, "title" | "list"> {
  list: ListingProps["list"] & { category: unknown };
  /** The category's name. */
  title: string;
  subtitle: string;
  wallpaper: ImageSourcePropType;
  /** The pages above it, topmost first. */
  parents: Crumb[];
  /** The categories inside it. */
  links?: CategoryLinks;
  listTitle: string;
}

function Links({ title, items }: CategoryLinks) {
  const { navigate } = useAppRouter();

  return (
    <View className="mx-2 flex flex-col gap-3">
      <Text size="xs" weight="semibold" color="secondary" className="uppercase tracking-wider">
        {title}
      </Text>
      <View className="flex flex-row flex-wrap gap-2">
        {items.map(({ name, href }) => (
          <Chip key={name} label={name} selected role="link" onPress={() => navigate(href)} />
        ))}
      </View>
    </View>
  );
}

/** The page of a category: its hero, the categories inside it and what it lists. */
export default function CategoryPage({
  title,
  subtitle,
  wallpaper,
  parents,
  links,
  list,
  listTitle,
  ...listing
}: CategoryPageProps) {
  const { t } = useTranslation(NAMESPACE);
  const isMissing = !list.loading && !list.category;

  return (
    <MainLayout>
      <PageHero
        title={title}
        subtitle={subtitle}
        wallpaper={wallpaper}
        crumbs={[...parents, { label: title }]}
      />
      {isMissing ? (
        <ListPlaceholder
          error={list.error}
          onRetry={list.refetch}
          empty={{ icon: LayoutGrid, title: t("notFound") }}
        />
      ) : (
        <VerticalScroll>
          {links && links.items.length > 0 ? <Links {...links} /> : null}
          <Listing {...listing} title={listTitle} list={list} />
        </VerticalScroll>
      )}
    </MainLayout>
  );
}
