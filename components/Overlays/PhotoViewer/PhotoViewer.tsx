import IconButton from "@/components/Primitives/Button/IconButton";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { BlurView } from "expo-blur";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import useSheetMotion from "../useSheetMotion";

interface PhotoViewerProps {
  path?: string | null;
  isOpen: boolean;
  onClose: () => void;
}

/** A photo on its own, over the whole screen. */
export default function PhotoViewer({ path, isOpen, onClose }: PhotoViewerProps) {
  const { t } = useTranslation();
  const { top } = useSafeAreaInsets();
  const motion = useSheetMotion(isOpen);

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <BlurView intensity={100} tint="systemMaterialDark" style={StyleSheet.absoluteFill} />
      <View className="flex flex-1 items-center justify-center p-6" style={{ paddingTop: top }}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
          className="absolute inset-0 bg-black/40"
        />
        <Animated.View className="aspect-square w-full overflow-hidden rounded-2xl" style={motion}>
          <RemoteImage path={path} className="size-full" />
          <IconButton
            icon={X}
            label={t("common.close")}
            onPress={onClose}
            variant="overlay"
            className="absolute top-3 right-3"
          />
        </Animated.View>
      </View>
    </Modal>
  );
}
