import IconButton from "@/components/Primitives/Button/IconButton";
import { Title } from "@/components/Primitives/Title/Title";
import clsx from "clsx";
import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Modal as NativeModal, Pressable, ScrollView, View } from "react-native";
import Animated from "react-native-reanimated";
import useSheetMotion from "../useSheetMotion";

const SIZE_CLASS = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
} as const;

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  size?: keyof typeof SIZE_CLASS;
  children: ReactNode;
}

/** A dialog in the middle of the screen. For filters and short menus, use `BottomSheet`. */
export default function Modal({ isOpen, onClose, title, size = "md", children }: ModalProps) {
  const { t } = useTranslation();
  const motion = useSheetMotion(isOpen);

  return (
    <NativeModal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex flex-1 items-center justify-center p-4">
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
          className="absolute inset-0 bg-black/55"
        />
        <Animated.View
          className={clsx(
            "flex max-h-[90%] w-full flex-col overflow-hidden rounded-2xl bg-surface shadow-xl",
            SIZE_CLASS[size],
          )}
          style={motion}
        >
          <View className="flex flex-row items-center justify-between gap-3 border-b border-border-light py-2 pr-2 pl-5">
            <Title level="h2" size="h5" weight="semibold" numberOfLines={1} className="flex-1">
              {title}
            </Title>
            <IconButton icon={X} label={t("common.close")} onPress={onClose} />
          </View>
          <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerClassName="p-5">
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </NativeModal>
  );
}
