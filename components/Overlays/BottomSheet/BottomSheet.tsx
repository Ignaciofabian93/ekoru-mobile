import IconButton from "@/components/Primitives/Button/IconButton";
import { Title } from "@/components/Primitives/Title/Title";
import useKeyboardPadding from "@/hooks/useKeyboardPadding";
import { cn } from "@/utils/cn";
import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import useSheetMotion from "../useSheetMotion";

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  /** Stays over the scroll, e.g. a search field; the sheet is then tall, however little it finds. */
  header?: ReactNode;
  /** Stays under the scroll, e.g. the apply button. */
  footer?: ReactNode;
  children: ReactNode;
}

/** A sheet at the bottom of the screen, for filters, short menus and confirmations. */
export default function BottomSheet({ isOpen, onClose, title, header, footer, children }: BottomSheetProps) {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const keyboardPadding = useKeyboardPadding();
  const motion = useSheetMotion(isOpen);

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        // The inset inside the sheet already clears part of the keyboard.
        keyboardVerticalOffset={-bottom}
        className="flex flex-1 flex-col justify-end"
        // Android draws behind the keyboard.
        style={{ paddingBottom: keyboardPadding }}
      >
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
          className="absolute inset-0 bg-black/55"
        />
        <Animated.View
          className={cn(
            "flex max-h-[85%] flex-col overflow-hidden rounded-t-3xl bg-surface shadow-xl",
            header && "h-[85%]",
          )}
          style={[{ paddingBottom: bottom }, motion]}
        >
          <View className="mt-3 h-1 w-10 self-center rounded-full bg-border-strong" />
          {title ? (
            <View className="flex flex-row items-center justify-between gap-3 py-2 pr-2 pl-5">
              <Title level="h2" size="h5" weight="semibold" className="flex-1">
                {title}
              </Title>
              <IconButton icon={X} label={t("common.close")} onPress={onClose} />
            </View>
          ) : null}
          {header ? <View className="border-b border-border-light px-5 pt-1 pb-3">{header}</View> : null}
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerClassName="px-5 pt-2 pb-5"
          >
            {children}
          </ScrollView>
          {footer ? <View className="border-t border-border-light px-5 py-3">{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
