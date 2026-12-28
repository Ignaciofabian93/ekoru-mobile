import { NAMESPACE } from "@/components/Navigation/i18n";
import { Text } from "@/components/Primitives/Text/Text";
import { colors, gradients } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import clsx from "clsx";
import { LinearGradient } from "expo-linear-gradient";
import { Search } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, TextInput, View } from "react-native";

interface SearchBarProps {
  /** What the results on screen are for, only there. */
  term?: string;
}

/** The app's only search: it opens the results or, over them, changes what they are for. */
export default function SearchBar({ term }: SearchBarProps) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate, setParams } = useAppRouter();
  const [query, setQuery] = useState(term ?? "");
  const [isFocused, setIsFocused] = useState(false);

  const submit = () => {
    const q = query.trim();
    if (!q) return;
    if (term === undefined) {
      navigate({ pathname: "/(search)", params: { q } });
      setQuery("");
    } else {
      Keyboard.dismiss();
      setParams({ q });
    }
  };

  return (
    <View className="flex h-10 flex-row items-stretch" accessibilityRole="search">
      <View
        className={clsx(
          "flex min-w-0 flex-1 flex-row items-center gap-2 rounded-l-md border-2 border-r-0 bg-surface pl-3",
          isFocused ? "border-primary" : "border-border-strong",
        )}
      >
        <Search size={18} color={colors.inputPlaceholder} strokeWidth={2} />
        <TextInput
          className="h-full min-w-0 flex-1 py-0 pr-2 text-base font-normal text-foreground"
          placeholder={t("search.placeholder")}
          placeholderTextColor={colors.inputPlaceholder}
          accessibilityLabel={t("a11y.searchLabel")}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onSubmitEditing={submit}
          selectTextOnFocus={term !== undefined}
          returnKeyType="search"
        />
      </View>

      <Pressable
        onPress={submit}
        accessibilityRole="button"
        accessibilityLabel={t("search.submit")}
        className="shrink-0 active:opacity-85"
      >
        <LinearGradient
          colors={gradients.primaryButton}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          className="flex h-full items-center justify-center rounded-r-md px-4"
        >
          <Text size="sm" weight="semibold" color="white">
            {t("search.submit")}
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}
