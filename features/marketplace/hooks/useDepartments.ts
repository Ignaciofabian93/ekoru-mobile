import { GET_DEPARTMENTS } from "@/graphql/marketplace/queries";
import i18n from "@/i18n";
import { apiLanguage } from "@/i18n/locale";
import { useQuery } from "@apollo/client/react";
import type { Department } from "../types";

export default function useDepartments() {
  const language = apiLanguage(i18n.language);

  const { data, loading, error, refetch } = useQuery<{
    getDepartments: Department[];
  }>(GET_DEPARTMENTS, {
    variables: { language },
    fetchPolicy: "cache-first",
  });

  return {
    departments: data?.getDepartments ?? [],
    loading,
    error,
    refetch,
  };
}
