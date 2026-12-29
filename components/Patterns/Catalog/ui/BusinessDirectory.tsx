import { BusinessListCard, BusinessListCardSkeleton } from "@/components/Cards/BusinessCard";
import { MainLayout, VerticalScroll } from "@/components/Layout";
import type { Crumb } from "@/components/Patterns/Breadcrumb/Breadcrumb";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import useBusinesses from "@/hooks/useBusinesses";
import type { BusinessKind } from "@/hooks/useCategoryBusinesses";
import type { ImageSourcePropType } from "react-native";
import Listing, { type ListingProps } from "./Listing";

interface BusinessDirectoryProps extends Pick<ListingProps, "empty"> {
  kind: BusinessKind;
  title: string;
  subtitle: string;
  wallpaper: ImageSourcePropType;
  /** The section it is in. */
  parent: Crumb;
  listTitle: string;
}

/** Every business of a section: who they are and what they do, each leading to its page. */
export default function BusinessDirectory({
  kind,
  title,
  subtitle,
  wallpaper,
  parent,
  listTitle,
  empty,
}: BusinessDirectoryProps) {
  const { businesses, ...list } = useBusinesses(kind);

  return (
    <MainLayout>
      <PageHero title={title} subtitle={subtitle} wallpaper={wallpaper} crumbs={[parent, { label: title }]} />
      <VerticalScroll className="pt-6">
        <Listing title={listTitle} list={list} skeleton={BusinessListCardSkeleton} empty={empty}>
          {businesses.map((business) => (
            <BusinessListCard
              key={business.id}
              cardType={kind === "stores" ? "store" : "provider"}
              business={business}
            />
          ))}
        </Listing>
      </VerticalScroll>
    </MainLayout>
  );
}
