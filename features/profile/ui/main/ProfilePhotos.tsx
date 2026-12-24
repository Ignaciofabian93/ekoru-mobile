import BottomSheet from "@/components/Overlays/BottomSheet/BottomSheet";
import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { ProfileCover } from "@/components/Patterns/ProfileHeader";
import IconButton from "@/components/Primitives/Button/IconButton";
import type { ImageSource } from "@/hooks/useImagePicker";
import { useSeller } from "@/store/useAuthStore";
import { Camera, Images } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import usePhotoUpload, { type PhotoKind } from "../../hooks/usePhotoUpload";
import { NAMESPACE } from "./i18n";

/** iOS can't open the photo library while the sheet is still closing. */
const SHEET_CLOSING_MS = Platform.OS === "ios" ? 400 : 0;

/** The signed-in seller's cover and photo, with a button to change each one. */
export default function ProfilePhotos() {
  const { t } = useTranslation(NAMESPACE);
  const seller = useSeller();
  const { uploading, changePhoto } = usePhotoUpload();
  const [kind, setKind] = useState<PhotoKind>("profile");
  const [isSheetOpen, setSheetOpen] = useState(false);

  const openSheet = (next: PhotoKind) => {
    setKind(next);
    setSheetOpen(true);
  };

  const choose = (source: ImageSource) => {
    setSheetOpen(false);
    setTimeout(() => void changePhoto(kind, source), SHEET_CLOSING_MS);
  };

  return (
    <>
      <ProfileCover
        seller={seller}
        coverAction={
          <IconButton
            icon={Camera}
            label={t("changeCover")}
            onPress={() => openSheet("cover")}
            loading={uploading === "cover"}
            variant="overlay"
            className="absolute right-3 bottom-3"
          />
        }
        photoAction={
          <IconButton
            icon={Camera}
            label={t("changePhoto")}
            onPress={() => openSheet("profile")}
            loading={uploading === "profile"}
            variant="primary"
            size="sm"
            className="absolute right-0 bottom-0"
          />
        }
      />
      <BottomSheet
        isOpen={isSheetOpen}
        onClose={() => setSheetOpen(false)}
        title={t(kind === "cover" ? "changeCover" : "changePhoto")}
      >
        <ListGroup>
          <ListRow icon={Images} title={t("chooseFromLibrary")} onPress={() => choose("library")} />
          <ListRow icon={Camera} title={t("takePhoto")} onPress={() => choose("camera")} />
        </ListGroup>
      </BottomSheet>
    </>
  );
}
