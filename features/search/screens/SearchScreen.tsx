import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import { MainLayout } from "@/components/Layout";
import { useLocalSearchParams } from "expo-router";
import { Search } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import Results from "../ui/Results";

/** The results of the header's search, which hands its term over. */
export default function SearchScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { q = "" } = useLocalSearchParams<{ q?: string }>();
  const term = q.trim();

  return (
    // Another term starts over: page, filters and scroll.
    <MainLayout key={term}>
      {term ? (
        <Results term={term} />
      ) : (
        <EmptyState icon={Search} title={t("start")} description={t("startHint")} fill />
      )}
    </MainLayout>
  );
}
