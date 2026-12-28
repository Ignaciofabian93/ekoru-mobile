import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, VerticalScroll } from "@/components/Layout";
import type { Crumb } from "@/components/Patterns/Breadcrumb/Breadcrumb";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { LayoutGrid } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { ImageSourcePropType } from "react-native";
import { NAMESPACE } from "../i18n";
import CategoryLinks, { type CategoryLinksProps } from "./CategoryLinks";
import Listing, { type ListingProps } from "./Listing";

interface CategoryPageProps extends Omit<ListingProps, "title" | "list" | "toolbar">, CategoryLinksProps {
  list: ListingProps["list"] & { category: unknown };
  /** The category's name. */
  title: string;
  subtitle: string;
  wallpaper: ImageSourcePropType;
  /** The pages above it, topmost first. */
  parents: Crumb[];
  /** Who sells in it, between the cover and the list. */
  businesses?: ReactNode;
  listTitle: string;
}

/** The page of a category: its hero, who sells in it, the categories inside it and what it lists. */
export default function CategoryPage({
  title,
  subtitle,
  wallpaper,
  parents,
  links,
  businesses,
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
        <VerticalScroll className="gap-6 pt-6">
          {businesses}
          <Listing {...listing} title={listTitle} list={list} toolbar={<CategoryLinks links={links} />} />
        </VerticalScroll>
      )}
    </MainLayout>
  );
}
