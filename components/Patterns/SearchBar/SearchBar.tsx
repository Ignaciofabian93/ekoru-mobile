import { NAMESPACE } from "@/components/Navigation/i18n";
import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors, fontFamily, fontSize, spacing } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Search } from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

/**
 * The header search — the web navbar's `SearchBar`: an outlined field joined to
 * a gradient "Search" button. Submitting opens the search screen with the term.
 */
export default function SearchBar() {
  const { t } = useTranslation(NAMESPACE);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);

  const submit = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push({ pathname: "/(search)", params: { q: trimmed } });
    setQuery("");
  };

  return (
    <View style={styles.container} accessibilityRole="search">
      <View style={[styles.field, focused && styles.fieldFocused]}>
        <Search size={18} color={colors.inputPlaceholder} strokeWidth={2} />
        <TextInput
          style={styles.input}
          placeholder={t("search.placeholder")}
          placeholderTextColor={colors.inputPlaceholder}
          accessibilityLabel={t("a11y.searchLabel")}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={submit}
          returnKeyType="search"
          numberOfLines={1}
        />
      </View>

      <Pressable
        onPress={submit}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        accessibilityRole="button"
        accessibilityLabel={t("search.submit")}
        style={styles.submit}
      >
        {/* The gradient carries the rounded corners itself: Android doesn't
            reliably clip children to per-corner radii via overflow: hidden. */}
        <LinearGradient
          colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.submitFill, pressed && styles.pressed]}
        >
          <Text size="sm" weight="semibold" color="white">
            {t("search.submit")}
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const HEIGHT = 44;
const RADIUS = borderRadius.md;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "stretch",
    height: HEIGHT,
  },
  field: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingLeft: spacing[3],
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderRightWidth: 0,
    borderColor: colors.borderStrong,
    borderTopLeftRadius: RADIUS,
    borderBottomLeftRadius: RADIUS,
  },
  fieldFocused: {
    borderColor: colors.primary,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    paddingVertical: 0,
    paddingRight: spacing[2],
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.foreground,
  },
  submit: {
    flexShrink: 0,
    borderTopRightRadius: RADIUS,
    borderBottomRightRadius: RADIUS,
    overflow: "hidden",
  },
  submitFill: {
    flex: 1,
    paddingHorizontal: spacing[5],
    alignItems: "center",
    justifyContent: "center",
    borderTopRightRadius: RADIUS,
    borderBottomRightRadius: RADIUS,
  },
  pressed: {
    opacity: 0.85,
  },
});
