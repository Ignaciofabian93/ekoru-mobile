import { GET_MATERIALS } from "@/graphql/stores/queries";
import useApiLanguage from "@/hooks/useApiLanguage";
import { useQuery } from "@apollo/client/react";

interface Material {
  id: number;
  /** Its name in the reader's language. */
  label: string;
}

/** The materials a store product can be made of. */
export default function useMaterials() {
  const language = useApiLanguage();
  const { data, loading, refetch } = useQuery<{ materials: Material[] }>(GET_MATERIALS, {
    variables: { language },
  });
  return { materials: data?.materials ?? [], loading, refetch };
}
