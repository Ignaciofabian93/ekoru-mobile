import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { colors } from "@/design/tokens";
import { NAMESPACE } from "@/features/marketplace/i18n";
import { router, useLocalSearchParams } from "expo-router";
import { LayoutGrid } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import Breadcrumb from "../../../components/Patterns/BreadCrumbs/Breadcrumb";
import useProductsByDepartment from "../hooks/useProductsByDepartment";
import CategoryProductsSection from "../ui/CategoryProductsSection";
import Header from "../ui/header/Header";
import { ContentContainer, OuterContainer, ScrollContainer } from "../ui/layout/Container";

const wallpaperImage = require("@/assets/images/wallpaper-2.jpg");

export default function DepartmentScreen() {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { slug, name } = useLocalSearchParams<{ slug: string; name: string }>();
  const {
    department,
    loading,
    error,
    products,
    pageInfo,
    filters,
    hasActiveFilters,
    applyFilters,
    pageSize,
    setPage,
    setPageSize,
  } = useProductsByDepartment({ slug: slug ?? "", language: i18n.language });

  if (loading && !department) {
    return (
      <OuterContainer>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </OuterContainer>
    );
  }

  if (error || !department) {
    return (
      <OuterContainer>
        <View style={styles.centered}>
          <View style={styles.emptyIcon}>
            <LayoutGrid size={40} color={colors.foregroundTertiary} strokeWidth={1.5} />
          </View>
          <Title level="h5" weight="semibold" align="center" color="tertiary">
            {t("departmentNotFound")}
          </Title>
        </View>
      </OuterContainer>
    );
  }

  const categories = department.departmentCategory ?? [];
  const deptName = name ?? department.translation.name;

  return (
    <OuterContainer enableBottomInset>
      <ScrollContainer>
        <Header wallpaperImage={wallpaperImage} title={deptName} subtitle={t("departmentSubtitle")} />
        <ContentContainer>
          {/* ── Breadcrumb ─────────────────────────────────────────── */}
          <Breadcrumb
            items={[
              {
                label: t("marketplace"),
                onPress: () => router.push("/(marketplace)"),
              },
              { label: deptName },
            ]}
          />

          {/* ── Category chips ────────────────────────────────────── */}
          {categories.length > 0 && (
            <View style={styles.catsSection}>
              <Text size="xs" weight="semibold" color="tertiary" style={styles.catsLabel}>
                {t("categories")}
              </Text>
              <View style={styles.chips}>
                {categories.map((cat) => (
                  <Pressable
                    key={cat.id}
                    style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
                    onPress={() =>
                      router.push({
                        pathname: "/(marketplace)/department-category",
                        params: {
                          slug: cat.translation.slug,
                          name: cat.translation.name,
                          deptSlug: slug,
                          deptName,
                        },
                      })
                    }
                  >
                    <Text size="sm" weight="medium" style={styles.chipText}>
                      {cat.translation.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* ── Products (live) ───────────────────────────────────── */}
          <CategoryProductsSection
            categoryName={deptName}
            products={products}
            pageInfo={pageInfo}
            filters={filters}
            hasActiveFilters={hasActiveFilters}
            onApplyFilters={applyFilters}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </ContentContainer>
      </ScrollContainer>
    </OuterContainer>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.backgroundTertiary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  catsSection: {
    marginBottom: 28,
  },
  catsLabel: {
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  chipPressed: {
    backgroundColor: colors.background,
    borderColor: colors.borderFocus,
  },
  chipText: {
    color: colors.foreground,
  },
});
