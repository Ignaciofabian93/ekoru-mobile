import { MainLayout, PageBody } from "@/components/Layout";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Save } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useEditProfile from "../hooks/useEditProfile";
import BusinessInfoForm from "../ui/editProfile/BusinessInfoForm";
import ContactForm from "../ui/editProfile/ContactForm";
import { NAMESPACE } from "../ui/editProfile/i18n";
import LocationForm from "../ui/editProfile/LocationForm";
import PersonInfoForm from "../ui/editProfile/PersonInfoForm";
import ProfilePhotos from "../ui/main/ProfilePhotos";

export default function EditProfileScreen() {
  const { t } = useTranslation(NAMESPACE);
  const form = useEditProfile();

  const footer = (
    <MainButton
      text={t("saveChanges")}
      loadingText={t("saving")}
      onPress={form.handleSave}
      rightIcon={Save}
      loading={form.isSaving}
      size="lg"
      fullWidth
    />
  );

  return (
    <MainLayout footer={footer}>
      <ProfilePhotos />
      <PageBody>
        {form.personProfile ? (
          <PersonInfoForm
            values={form.personValues}
            onChange={(key, value) => form.setPersonValues((prev) => ({ ...prev, [key]: value }))}
          />
        ) : null}
        {form.bizProfile ? (
          <BusinessInfoForm
            values={form.bizValues}
            onChange={(key, value) => form.setBizValues((prev) => ({ ...prev, [key]: value }))}
          />
        ) : null}
        <LocationForm
          values={form.locationValues}
          onLocationChange={form.handleLocationChange}
          onAddressChange={form.setAddress}
        />
        <ContactForm
          values={form.contactValues}
          onChange={(key, value) => form.setContactValues((prev) => ({ ...prev, [key]: value }))}
        />
      </PageBody>
    </MainLayout>
  );
}
