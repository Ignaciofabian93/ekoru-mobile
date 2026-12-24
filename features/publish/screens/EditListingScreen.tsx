import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import { ItemFallback } from "@/components/Patterns/ItemDetail";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Title } from "@/components/Primitives/Title/Title";
import { useLocalSearchParams } from "expo-router";
import { Pencil, Save } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useEditableListing from "../hooks/useEditableListing";
import useEditListing from "../hooks/useEditListing";
import useListingTypeForm from "../hooks/useListingTypeForm";
import { NAMESPACE } from "../i18n";
import type { AnyListingForm, SavedListing } from "../types";
import UploadingOverlay from "../ui/UploadingOverlay";

export default function EditListingScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { id } = useLocalSearchParams<{ id: string }>();
  const form = useListingTypeForm();
  const { listing, ...query } = useEditableListing(form, id ?? "");

  if (!listing)
    return <ItemFallback query={query} title={t("edit.notFound")} description={t("edit.notFoundHint")} />;
  return <EditForm form={form} listing={listing} />;
}

/** Every step at once: an edit is usually one small change. */
function EditForm({ form, listing }: { form: AnyListingForm; listing: SavedListing }) {
  const { t } = useTranslation(NAMESPACE);
  const { values, errors, set, save, isSaving } = useEditListing(form, listing);

  return (
    <View className="flex-1">
      <MainLayout
        footer={
          <MainButton
            text={t("edit.save")}
            leftIcon={Save}
            onPress={save}
            size="lg"
            fullWidth
            loading={isSaving}
          />
        }
      >
        <GradientHeader icon={Pencil} title={t("edit.title")} subtitle={listing.name} />
        <PageBody className="gap-8">
          {form.steps.map(({ key, component: Step }) => (
            <View key={key} className="flex flex-col gap-4">
              <Title level="h2" size="h5" weight="semibold">
                {t(`steps.${key}`)}
              </Title>
              <Step values={values} errors={errors} set={set} />
            </View>
          ))}
        </PageBody>
      </MainLayout>
      {isSaving ? <UploadingOverlay label={t("edit.saving")} /> : null}
    </View>
  );
}
