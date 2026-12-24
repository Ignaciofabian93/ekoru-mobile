import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useKeyboardHeight from "@/hooks/useKeyboardHeight";
import { includesText } from "@/utils/includesText";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Modal, Platform, Pressable, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { placeDropdown, type SelectAnchor } from "./placeDropdown";

export type SelectValue = string | number;

export interface Option {
  label: string;
  value: SelectValue;
}

interface SelectDropdownProps {
  anchor: SelectAnchor;
  options: Option[];
  value?: SelectValue;
  onSelect: (value: SelectValue) => void;
  onClose: () => void;
  searchEnabled: boolean;
}

export default function SelectDropdown({
  anchor,
  options,
  value,
  onSelect,
  onClose,
  searchEnabled,
}: SelectDropdownProps) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const [search, setSearch] = useState("");
  const matches = options.filter((option) => includesText(option.label, search));

  // Android measures a field from under the status bar, and the list opens over the whole screen.
  const y = Platform.OS === "android" ? anchor.y + top : anchor.y;
  const place = placeDropdown(
    { ...anchor, y },
    { count: options.length, hasSearch: searchEnabled },
    { height, top, bottom, keyboard },
  );

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      {/* Beside the options: around them, a screen reader would take them all as one */}
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t("common.close")}
        className="absolute inset-0"
      />
      <View
        className="absolute overflow-hidden rounded-lg border border-border-light bg-surface shadow-md"
        style={{ left: anchor.x, width: anchor.width, ...place }}
      >
        {searchEnabled ? (
          <TextInput
            accessibilityLabel={t("common.search")}
            placeholder={t("common.search")}
            placeholderTextColor={colors.inputPlaceholder}
            value={search}
            onChangeText={setSearch}
            className="border-b border-border-light px-4 py-2 text-base font-normal text-input-text"
          />
        ) : null}
        <FlatList
          data={matches}
          keyExtractor={(option) => String(option.value)}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={Separator}
          ListEmptyComponent={
            <Text size="sm" color="secondary" className="px-4 py-3 italic">
              {t("common.noResults")}
            </Text>
          }
          renderItem={({ item }) => (
            <OptionRow
              label={item.label}
              isSelected={item.value === value}
              onPress={() => onSelect(item.value)}
            />
          )}
        />
      </View>
    </Modal>
  );
}

function Separator() {
  return <View className="h-px bg-border-light" />;
}

function OptionRow({
  label,
  isSelected,
  onPress,
}: {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="menuitem"
      accessibilityState={{ selected: isSelected }}
      className="flex flex-row items-center gap-2.5 px-4 py-3.5 active:bg-surface-active"
    >
      {isSelected ? <SoftGradient className="absolute inset-0 border-0" /> : null}
      <Text
        weight={isSelected ? "semibold" : "normal"}
        color={isSelected ? "white" : "default"}
        className="flex-1 leading-5"
      >
        {label}
      </Text>
      {isSelected ? <Check size={16} color={colors.white} strokeWidth={2.5} /> : null}
    </Pressable>
  );
}
