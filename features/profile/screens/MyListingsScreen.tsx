import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import MainButton from "@/components/Primitives/Button/MainButton";
import useAppRouter from "@/hooks/useAppRouter";
import useListingTypes from "@/hooks/useListingTypes";
import { routes } from "@/utils/routes";
import { Layers, PackagePlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useListingActions from "../hooks/useListingActions";
import useMyListings from "../hooks/useMyListings";
import { NAMESPACE } from "../ui/listings/i18n";
import ListingCard from "../ui/listings/ListingCard";
import { LISTING_STATUSES } from "../utils/listings";

export default function MyListingsScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const types = useListingTypes();
  const [picked, setType] = useState(types[0]);
  const type = types.includes(picked) ? picked : types[0];
  const { listings, status, setStatus, countOf, loading, refreshing, error, refetch } = useMyListings(type);
  const { isBusy, toggle, remove } = useListingActions(type);
  const publish = () => navigate(routes.publish(type));
  // Only a deal between people closes a listing
  const statuses = LISTING_STATUSES.filter((value) => value !== "sold" || type === "PRODUCT");

  return (
    <MainLayout
      refresh={{ refreshing, onRefresh: refetch }}
      footer={<MainButton text={t("publish")} leftIcon={PackagePlus} size="lg" fullWidth onPress={publish} />}
    >
      <GradientHeader icon={Layers} title={t("title")} subtitle={t("subtitle")} />
      <PageBody className="gap-3">
        {types.length > 1 ? (
          <SegmentedTabs
            label={t("title")}
            tone="violet"
            options={types.map((value) => ({ value, label: t(`types.${value}`) }))}
            value={type}
            onChange={setType}
          />
        ) : null}
        <SegmentedTabs
          options={statuses.map((value) => ({
            value,
            label: t(`status.${value}`),
            count: countOf(value),
          }))}
          value={status}
          onChange={setStatus}
        />
        {listings.length === 0 ? (
          <ListPlaceholder
            loading={loading}
            error={error}
            errorTitle={t("loadError")}
            onRetry={refetch}
            empty={{
              icon: Layers,
              title: t(`empty.${status}.title`),
              description: t(`empty.${status}.description`),
            }}
          />
        ) : null}
        {listings.map((listing) => (
          <ListingCard
            key={listing.id}
            type={type}
            listing={listing}
            busy={isBusy}
            onToggle={() => void toggle(listing)}
            onDelete={() => void remove(listing)}
          />
        ))}
      </PageBody>
    </MainLayout>
  );
}
